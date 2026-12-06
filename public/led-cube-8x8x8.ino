/* =====================================================================
 *  LED CUBE 8x8x8  —  firmware v2  —  Arduino Uno R3
 *
 *  Phần cứng (giữ nguyên mạch đang có)
 *    8× 74HC595 nối tiếp: DS=D11 (MOSI), SH_CP=D13 (SCK), ST_CP=D10 (chốt)
 *    64 anode → trở 330Ω → 64 ngõ ra 595
 *    8× 2N2222 NPN, cathode chung từng lớp, chân lớp D2..D9 (mức HIGH = bật)
 *    Nút kéo GND, INPUT_PULLUP: A0..A3 nhóm hiệu ứng, A4 TẮT, A5 RESET, D12 AUTO
 *
 *  BẮT BUỘC trên base mỗi 2N2222: trở 470Ω (1kΩ vẫn chạy, đừng nối thẳng).
 *  Nối thẳng base vào chân Uno sẽ kéo quá dòng và làm hỏng chân.
 *
 *  Vì sao bản cũ không an toàn khi nguồn lấy từ Uno
 *    Trở 330Ω: LED đỏ ≈ 9mA/chân, không phải "< 5mA" như comment cũ.
 *    Cả lớp 64 LED sáng ≈ 580mA. Quét lớp KHÔNG chia dòng nguồn cho 8 —
 *    tại mọi thời điểm có đúng 1 lớp được nối GND, nên nguồn phải chịu
 *    cả dòng lớp đó. USB Uno chỉ chịu khoảng 350–400mA.
 *    8 ngõ của một 74HC595 cùng lúc ≈ 72mA, sát trần tuyệt đối 70mA/vỏ.
 *
 *  Bản này làm hai việc trong phần mềm
 *    1. COLUMN_SPLIT: mỗi lớp hiện một nửa số cột, rồi nửa kia.
 *       Đỉnh dòng khi khối sáng hết ≈ 32 × 9mA ≈ 290mA. Mỗi 595 chỉ
 *       nguồn 4 LED (≈ 36mA).
 *    2. PWM 4 nấc (mặc định 3/4) giảm thêm dòng trung bình và nhiệt.
 *       PWM không giảm dòng đỉnh — việc đó là của COLUMN_SPLIT.
 *    Có nguồn 5V ≥ 1A cấp vào chân 5V (không đưa > 5.5V) thì đặt
 *    COLUMN_SPLIT = 0 để sáng gấp đôi.
 *
 *  Sửa lỗi quét
 *    ISR cũ ghi SPDR rồi chờ cờ SPIF nhưng không đọc lại SPDR.
 *    Trên ATmega328P, SPIF chỉ xóa khi đọc SPSR rồi đọc SPDR. Từ byte
 *    thứ 2 vòng chờ thoát ngay, xung chốt có thể đánh lên trước khi
 *    đủ 8 byte — hình sai, bóng ma.
 *
 *  Nối dây giữ đúng thứ tự bản cũ: byte hàng 0 dịch ra trước (về
 *  595 xa nhất), bit 0 của byte là cột x = 0. Nếu trục X bị lật,
 *  đặt MIRROR_X = 1, không cần sửa hiệu ứng.
 * ===================================================================== */

#include <SPI.h>
#include <EEPROM.h>
#include <avr/pgmspace.h>
#include <string.h>

// ================= TÙY CHỌN MẠCH =================
#define COLUMN_SPLIT  1     // 1 = an toàn với nguồn từ Uno. 0 = sáng gấp đôi
#define MIRROR_X      0     // 1 nếu trục X trên khối bị ngược
#define PWM_STEPS     4
#define NUM_EFFECTS   20
#define EE_MAGIC      0xB8

#define PIN_LATCH     10
#define PIN_AUTO      12

// ================= ĐỆM KÉP =================
// ISR chỉ đọc fb[isrBuf]. loop chỉ ghi fb[cpuBuf]. Đổi isrBuf sau khi
// khung đã vẽ xong — không xé hình giữa lúc đang dịch.
uint8_t fb[2][8][8];
volatile uint8_t isrBuf = 0;
uint8_t cpuBuf = 1;

volatile uint8_t brightness = 3;   // 1..4, nấc PWM
uint8_t speedPct = 100;            // 50..200
uint8_t currentEffect = 0;
bool offMode = false;
bool autoMode = false;

unsigned long lastEffectMs = 0;
unsigned long lastAutoMs = 0;

// Hồ dùng chung — chỉ một hiệu ứng chạy tại một thời điểm.
int16_t px[16], py[16], pz[16];
int8_t  pvx[16], pvy[16], pvz[16];
uint8_t plife[16];
uint8_t heat[64];
int16_t gN, gAx, gAy, gDir;

// ================= SIN 64 BƯỚC (−127..127) =================
static const int8_t SIN64[64] PROGMEM = {
  0, 12, 25, 37, 49, 60, 71, 81, 90, 98, 106, 112, 117, 122, 125, 126,
  127, 126, 125, 122, 117, 112, 106, 98, 90, 81, 71, 60, 49, 37, 25, 12,
  0, -12, -25, -37, -49, -60, -71, -81, -90, -98, -106, -112, -117, -122, -125, -126,
  -127, -126, -125, -122, -117, -112, -106, -98, -90, -81, -71, -60, -49, -37, -25, -12
};

static const uint16_t INTERVALS[NUM_EFFECTS] PROGMEM = {
  90, 80, 70, 80, 70,
  45, 80, 80, 55, 50,
  40, 55, 70, 50, 70,
  55, 50, 60, 36, 50
};

static const uint8_t BEAT[16] PROGMEM = {
  2, 3, 5, 7, 5, 3, 2, 5, 9, 12, 8, 4, 2, 2, 2, 2
};

static const int8_t CORN[8][3] PROGMEM = {
  {-100, -100, -100}, {100, -100, -100}, {-100, 100, -100}, {100, 100, -100},
  {-100, -100,  100}, {100, -100,  100}, {-100, 100,  100}, {100, 100,  100}
};

static const uint8_t EDGES[12][2] PROGMEM = {
  {0, 1}, {2, 3}, {4, 5}, {6, 7},
  {0, 2}, {1, 3}, {4, 6}, {5, 7},
  {0, 4}, {1, 5}, {2, 6}, {3, 7}
};

static inline int8_t isin(uint8_t a) {
  return (int8_t)pgm_read_byte(&SIN64[a & 63]);
}
static inline int8_t icos(uint8_t a) { return isin((uint8_t)(a + 16)); }

static inline int clamp8(int v) {
  if (v < 0) return 0;
  if (v > 7) return 7;
  return v;
}

static inline void clearCpu() { memset(fb[cpuBuf], 0, 64); }

static inline void setLED(int x, int y, int z) {
  if ((unsigned)x > 7u || (unsigned)y > 7u || (unsigned)z > 7u) return;
#if MIRROR_X
  x = 7 - x;
#endif
  fb[cpuBuf][z][y] |= (uint8_t)(1u << x);
}

static void publish() {
  __asm__ __volatile__("" ::: "memory");
  isrBuf = cpuBuf;
  cpuBuf ^= 1;
  memset(fb[cpuBuf], 0, 64);
}

static inline int dist2(int x, int y, int z) {
  int dx = x * 2 - 7;
  int dy = y * 2 - 7;
  int dz = z * 2 - 7;
  return dx * dx + dy * dy + dz * dz;
}

static uint8_t adist(int x, int y, int z, int x0, int y0, int z0) {
  uint8_t a = (uint8_t)abs(x - x0);
  uint8_t b = (uint8_t)abs(y - y0);
  uint8_t c = (uint8_t)abs(z - z0);
  uint8_t t;
  if (a < b) { t = a; a = b; b = t; }
  if (a < c) { t = a; a = c; c = t; }
  if (b < c) { t = b; b = c; c = t; }
  return (uint8_t)(a + (b >> 1) + (c >> 2));
}

static inline int toVox(int v) {
  int s = v + 112;
  if (s < 0) s = 0;
  int q = (s * 8) / 225;
  if (q > 7) q = 7;
  return q;
}

static void project(int x, int y, int z, uint8_t ay, uint8_t ax, int &ox, int &oy, int &oz) {
  int cy = icos(ay), sy = isin(ay);
  int cx = icos(ax), sx = isin(ax);
  int rx = (x * cy - z * sy) / 127;
  int rz = (x * sy + z * cy) / 127;
  int ny = (y * cx - rz * sx) / 127;
  int nz = (y * sx + rz * cx) / 127;
  ox = toVox(rx);
  oy = toVox(ny);
  oz = toVox(nz);
}

static void line2(int x0, int y0, int x1, int y1, int z) {
  int dx = abs(x1 - x0);
  int sx = x0 < x1 ? 1 : -1;
  int dy = -abs(y1 - y0);
  int sy = y0 < y1 ? 1 : -1;
  int err = dx + dy;
  for (uint8_t guard = 0; guard < 16; guard++) {
    setLED(x0, y0, z);
    if (x0 == x1 && y0 == y1) break;
    int e2 = err << 1;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}

// ================= HIỆU ỨNG =================

static void e0_init() { gN = 0; gDir = 1; }
static void e0_update() {
  clearCpu();
  int fill = gN;
  for (int z = 0; z < fill && z < 8; z++)
    for (int y = 0; y < 8; y++) fb[cpuBuf][z][y] = 0xFF;
  gN += gDir;
  if (gN > 8) { gN = 8; gDir = -1; }
  else if (gN < 0) { gN = 0; gDir = 1; }
}

static void e1_init() { gN = 0; }
static void e1_update() {
  clearCpu();
  int tri = gN < 8 ? gN : 15 - gN;
  int size = tri + 1;
  int o = (8 - size) >> 1;
  for (int z = o; z < o + size; z++)
    for (int y = o; y < o + size; y++)
      for (int x = o; x < o + size; x++) setLED(x, y, z);
  gN = (gN + 1) & 15;
}

static void e2_init() {
  for (uint8_t i = 0; i < 10; i++) {
    px[i] = random(8); py[i] = random(8); pz[i] = random(14); plife[i] = 0;
  }
}
static void e2_update() {
  clearCpu();
  for (uint8_t i = 0; i < 10; i++) {
    if (plife[i]) {
      int x = px[i], y = py[i];
      setLED(x, y, 0); setLED(x - 1, y, 0); setLED(x + 1, y, 0);
      setLED(x, y - 1, 0); setLED(x, y + 1, 0);
      if (--plife[i] == 0) {
        px[i] = random(8); py[i] = random(8); pz[i] = 8 + random(6);
      }
      continue;
    }
    pz[i]--;
    if (pz[i] < 0) { plife[i] = 3; continue; }
    if (pz[i] <= 7) setLED(px[i], py[i], pz[i]);
  }
}

static void e3_init() {
  for (uint8_t i = 0; i < 16; i++) {
    px[i] = random(8); py[i] = random(8); pz[i] = random(8); plife[i] = random(8);
  }
}
static void e3_update() {
  clearCpu();
  for (uint8_t i = 0; i < 16; i++) {
    plife[i]++;
    if ((plife[i] & 7) == 0) {
      int axis = random(3);
      int step = (int)random(3) - 1;
      if (axis == 0) px[i] = clamp8(px[i] + step);
      else if (axis == 1) py[i] = clamp8(py[i] + step);
      else pz[i] = clamp8(pz[i] + step);
    }
    if (random(40) == 0) {
      px[i] = random(8); py[i] = random(8); pz[i] = random(8);
    }
    if (plife[i] & 2) setLED(px[i], py[i], pz[i]);
  }
}

static void e4_init() { gN = 0; gAx = 0; }
static void e4_update() {
  clearCpu();
  int pos = gN;
  if (gAx == 0) {
    for (int y = 0; y < 8; y++) fb[cpuBuf][pos][y] = 0xFF;
  } else if (gAx == 1) {
    for (int z = 0; z < 8; z++) fb[cpuBuf][z][pos] = 0xFF;
  } else {
    for (int z = 0; z < 8; z++)
      for (int y = 0; y < 8; y++) setLED(pos, y, z);
  }
  if (++gN > 7) { gN = 0; gAx = (gAx + 1) % 3; }
}

static void e5_init() { gN = 0; }
static void e5_update() {
  clearCpu();
  for (int t = 0; t < 4; t++) {
    int i = (gN - t + 64) & 63;
    int yy = i >> 3;
    int xx = i & 7;
    if (yy & 1) xx = 7 - xx;
    for (int z = 0; z < 8; z++) setLED(xx, yy, z);
  }
  gN = (gN + 1) & 63;
}

static void e6_init() { gN = 6; }
static void e6_update() {
  clearCpu();
  int r = gN;
  int hi = r * r;
  int lo = r > 2 ? (r - 2) * (r - 2) : 0;
  for (int z = 0; z < 8; z++)
    for (int y = 0; y < 8; y++)
      for (int x = 0; x < 8; x++) {
        int d = dist2(x, y, z);
        if (d >= lo && d <= hi) setLED(x, y, z);
      }
  if (++gN > 14) gN = 2;
}

static void e7_init() { gN = 13; gDir = -1; }
static void e7_update() {
  if (gN < 2) { gN = 2; gDir = 1; }
  clearCpu();
  int hi = gN * gN;
  for (int z = 0; z < 8; z++)
    for (int y = 0; y < 8; y++)
      for (int x = 0; x < 8; x++)
        if (dist2(x, y, z) <= hi) setLED(x, y, z);
  gN += gDir;
  if (gN < 2) { gN = 2; gDir = 1; }
  else if (gN > 13) { gN = 13; gDir = -1; }
}

static void e8_init() {
  for (uint8_t i = 0; i < 12; i++) { px[i] = 3; py[i] = 3; pz[i] = 4; }
  gN = 0;
}
static void e8_update() {
  int next = (gN + 1) % 12;
  px[next] = clamp8(px[gN] + (int)random(3) - 1);
  py[next] = clamp8(py[gN] + (int)random(3) - 1);
  pz[next] = clamp8(pz[gN] + (int)random(3) - 1);
  gN = next;
  clearCpu();
  for (uint8_t i = 0; i < 12; i++) setLED(px[i], py[i], pz[i]);
}

static void e9_init() { gN = 0; }
static void e9_update() {
  clearCpu();
  int ph = gN & 7;
  for (int z = 0; z < 8; z++)
    for (int y = 0; y < 8; y++)
      for (int x = 0; x < 8; x++) {
        int m = (x + y + z + ph) & 7;
        if (m == 0 || m == 4) setLED(x, y, z);
      }
  gN++;
}

static void e10_launch() {
  gAx = 0;
  px[15] = 40 + (int)random(32);
  py[15] = 40 + (int)random(32);
  pz[15] = 0;
  for (uint8_t i = 0; i < 14; i++) plife[i] = 0;
}
static void e10_init() { e10_launch(); }
static void e10_update() {
  if (gAx == 1) {
    uint8_t alive = 0;
    for (uint8_t i = 0; i < 14; i++) {
      if (!plife[i]) continue;
      px[i] += pvx[i];
      py[i] += pvy[i];
      pz[i] += pvz[i];
      if (pvz[i] > -8) pvz[i]--;
      if (plife[i] > 1) alive++;
      plife[i]--;
    }
    if (!alive) e10_launch();
  }
  clearCpu();
  if (gAx == 0) {
    pz[15] += 20;
    int x = px[15] >> 4, y = py[15] >> 4, z = pz[15] >> 4;
    setLED(x, y, z); setLED(x, y, z - 1); setLED(x, y, z - 2);
    if (z >= 5) {
      gAx = 1;
      for (uint8_t i = 0; i < 14; i++) {
        uint8_t ang = (uint8_t)((i * 9) & 63);
        px[i] = px[15]; py[i] = py[15]; pz[i] = pz[15];
        pvx[i] = (int8_t)((icos(ang) * 3) / 64);
        pvy[i] = (int8_t)((isin(ang) * 3) / 64);
        pvz[i] = (int8_t)((isin((uint8_t)(ang << 1)) * 3) / 64);
        plife[i] = (uint8_t)(14 + (i & 3));
      }
    }
    return;
  }
  for (uint8_t i = 0; i < 14; i++) {
    if (!plife[i]) continue;
    int sx = px[i] >> 4, sy = py[i] >> 4, sz = pz[i] >> 4;
    setLED(sx, sy, sz);
    if ((plife[i] & 3) == 0) setLED(sx, sy, sz + 1);
  }
}

static void e11_init() {
  for (uint8_t i = 0; i < 12; i++) {
    px[i] = random(8); py[i] = random(8);
    pz[i] = (int)random(16) - 2;
    plife[i] = (uint8_t)(3 + random(3));
  }
}
static void e11_update() {
  clearCpu();
  for (uint8_t i = 0; i < 12; i++) {
    pz[i]--;
    if (pz[i] + plife[i] < 0) {
      px[i] = random(8); py[i] = random(8);
      pz[i] = 8 + (int)random(8);
      plife[i] = (uint8_t)(3 + random(3));
    }
    for (uint8_t t = 0; t < plife[i]; t++) setLED(px[i], py[i], pz[i] + t);
  }
}

static void e12_init() { gN = 0; }
static void e12_update() {
  clearCpu();
  for (int z = 0; z < 8; z++) {
    uint8_t a = (uint8_t)((z * 8 + gN) & 63);
    int s = isin(a), c = icos(a);
    int x1 = clamp8(3 + (c * 6) / 128);
    int y1 = clamp8(3 + (s * 6) / 128);
    int x2 = clamp8(3 - (c * 6) / 128);
    int y2 = clamp8(3 - (s * 6) / 128);
    setLED(x1, y1, z);
    setLED(x2, y2, z);
    if ((z & 1) == 0) line2(x1, y1, x2, y2, z);
  }
  gN = (gN + 1) & 63;
}

static void e13_init() { gN = 0; }
static void e13_update() {
  clearCpu();
  int r = pgm_read_byte(&BEAT[gN & 15]);
  int hi = r * r;
  for (int z = 0; z < 8; z++)
    for (int y = 0; y < 8; y++)
      for (int x = 0; x < 8; x++)
        if (dist2(x, y, z) <= hi) setLED(x, y, z);
  gN++;
}

static void e14_init() {
  for (uint8_t i = 0; i < 14; i++) {
    px[i] = random(8); py[i] = random(8); pz[i] = random(8);
    plife[i] = random(6);
  }
  gAx = 0;
}
static void e14_update() {
  clearCpu();
  for (uint8_t i = 0; i < 14; i++) {
    plife[i]++;
    if (plife[i] & 3) setLED(px[i], py[i], pz[i]);
    if (random(36) == 0) {
      px[i] = random(8); py[i] = random(8); pz[i] = random(8);
    }
  }
  if (gAx == 0) {
    if (random(18) == 0) {
      gAx = 1;
      px[15] = random(8); py[15] = random(8); pz[15] = 7;
      pvx[0] = (int8_t)((int)random(3) - 1);
      pvy[0] = (int8_t)((int)random(3) - 1);
      plife[15] = 6;
    }
  } else {
    setLED(px[15], py[15], pz[15]);
    setLED(px[15] - pvx[0], py[15] - pvy[0], pz[15] + 1);
    px[15] += pvx[0];
    py[15] += pvy[0];
    pz[15]--;
    if (--plife[15] == 0 || pz[15] < 0) gAx = 0;
  }
}

static void e15_init() { memset(heat, 0, sizeof(heat)); gN = 0; }
static void e15_update() {
  for (uint8_t i = 0; i < 64; i++) {
    uint8_t cool = (uint8_t)(8 + ((i + gN) & 3) * 4);
    heat[i] = heat[i] > cool ? (uint8_t)(heat[i] - cool) : 0;
  }
  for (uint8_t k = 0; k < 5; k++) heat[random(64)] = (uint8_t)(220 + random(36));
  for (uint8_t i = 0; i < 64; i++) {
    if (heat[i] > 160 && random(3) == 0) {
      uint8_t n = (uint8_t)(i + (random(2) == 0 ? 1 : 8));
      if (n < 64 && heat[n] < heat[i]) heat[n] = heat[i] >> 1;
    }
  }
  clearCpu();
  for (uint8_t i = 0; i < 64; i++) {
    int x = i & 7, y = i >> 3;
    int levels = heat[i] >> 5;
    for (int z = 0; z < levels; z++) setLED(x, y, z);
  }
  gN++;
}

static void e16_init() { gN = 0; }
static void e16_update() {
  clearCpu();
  int w1 = gN % 12;
  int w2 = (gN + 5) % 12;
  for (int z = 0; z < 8; z++)
    for (int y = 0; y < 8; y++)
      for (int x = 0; x < 8; x++)
        if (adist(x, y, z, 1, 1, 2) == w1 || adist(x, y, z, 6, 5, 6) == w2)
          setLED(x, y, z);
  gN++;
}

static void e17_init() { gN = 0; }
static void e17_update() {
  clearCpu();
  gN++;
  if (random(7) == 0) return;
  int x = 1 + (int)random(6);
  int y = 1 + (int)random(6);
  int branchAt = 2 + (int)random(4);
  int bx = x, by = y;
  int bvx = (int)random(3) - 1;
  int bvy = (int)random(3) - 1;
  for (int z = 7; z >= 0; z--) {
    setLED(x, y, z);
    if ((z & 1) == 0) setLED(clamp8(x + 1), y, z);
    if (z == branchAt) { bx = x; by = y; }
    if (random(2) == 0) x = clamp8(x + (int)random(3) - 1);
    if (random(2) == 0) y = clamp8(y + (int)random(3) - 1);
  }
  for (int z = branchAt; z >= 1; z--) {
    setLED(bx, by, z);
    bx = clamp8(bx + bvx);
    by = clamp8(by + bvy);
  }
}

static void e18_init() {
  px[0] = 32; py[0] = 48; pz[0] = 80;
  pvx[0] = 5; pvy[0] = -4; pvz[0] = -6;
  px[1] = py[1] = 2; pz[1] = 5;
  px[2] = py[2] = 2; pz[2] = 5;
}
static void e18_update() {
  px[2] = px[1]; py[2] = py[1]; pz[2] = pz[1];
  px[1] = px[0] >> 4; py[1] = py[0] >> 4; pz[1] = pz[0] >> 4;
  px[0] += pvx[0]; py[0] += pvy[0]; pz[0] += pvz[0];
  if (px[0] < 0) { px[0] = 0; pvx[0] = (int8_t)abs(pvx[0]); }
  else if (px[0] > 96) { px[0] = 96; pvx[0] = (int8_t)-abs(pvx[0]); }
  if (py[0] < 0) { py[0] = 0; pvy[0] = (int8_t)abs(pvy[0]); }
  else if (py[0] > 96) { py[0] = 96; pvy[0] = (int8_t)-abs(pvy[0]); }
  if (pz[0] < 0) { pz[0] = 0; pvz[0] = (int8_t)abs(pvz[0]); }
  else if (pz[0] > 96) { pz[0] = 96; pvz[0] = (int8_t)-abs(pvz[0]); }
  clearCpu();
  setLED(px[2], py[2], pz[2]);
  setLED(px[1], py[1], pz[1]);
  int ox = px[0] >> 4, oy = py[0] >> 4, oz = pz[0] >> 4;
  for (int dz = 0; dz < 2; dz++)
    for (int dy = 0; dy < 2; dy++)
      for (int dx = 0; dx < 2; dx++) setLED(ox + dx, oy + dy, oz + dz);
}

static void e19_init() { gAy = 0; gAx = 8; }
static void e19_update() {
  clearCpu();
  int proj[8][3];
  for (uint8_t i = 0; i < 8; i++) {
    int x = (int8_t)pgm_read_byte(&CORN[i][0]);
    int y = (int8_t)pgm_read_byte(&CORN[i][1]);
    int z = (int8_t)pgm_read_byte(&CORN[i][2]);
    project(x, y, z, (uint8_t)(gAy & 63), (uint8_t)(gAx & 63), proj[i][0], proj[i][1], proj[i][2]);
  }
  for (uint8_t e = 0; e < 12; e++) {
    uint8_t a = pgm_read_byte(&EDGES[e][0]);
    uint8_t b = pgm_read_byte(&EDGES[e][1]);
    for (int s = 0; s <= 4; s++) {
      int x = (proj[a][0] * (4 - s) + proj[b][0] * s) / 4;
      int y = (proj[a][1] * (4 - s) + proj[b][1] * s) / 4;
      int z = (proj[a][2] * (4 - s) + proj[b][2] * s) / 4;
      setLED(x, y, z);
    }
  }
  gAy = (gAy + 1) & 63;
  if (gAy & 1) gAx = (gAx + 1) & 63;
}

static void effectInit(uint8_t e) {
  switch (e) {
    case 0: e0_init(); break; case 1: e1_init(); break; case 2: e2_init(); break;
    case 3: e3_init(); break; case 4: e4_init(); break; case 5: e5_init(); break;
    case 6: e6_init(); break; case 7: e7_init(); break; case 8: e8_init(); break;
    case 9: e9_init(); break; case 10: e10_init(); break; case 11: e11_init(); break;
    case 12: e12_init(); break; case 13: e13_init(); break; case 14: e14_init(); break;
    case 15: e15_init(); break; case 16: e16_init(); break; case 17: e17_init(); break;
    case 18: e18_init(); break; default: e19_init(); break;
  }
}

static void effectUpdate(uint8_t e) {
  switch (e) {
    case 0: e0_update(); break; case 1: e1_update(); break; case 2: e2_update(); break;
    case 3: e3_update(); break; case 4: e4_update(); break; case 5: e5_update(); break;
    case 6: e6_update(); break; case 7: e7_update(); break; case 8: e8_update(); break;
    case 9: e9_update(); break; case 10: e10_update(); break; case 11: e11_update(); break;
    case 12: e12_update(); break; case 13: e13_update(); break; case 14: e14_update(); break;
    case 15: e15_update(); break; case 16: e16_update(); break; case 17: e17_update(); break;
    case 18: e18_update(); break; default: e19_update(); break;
  }
}

static uint16_t scaledInterval() {
  uint16_t base = pgm_read_word(&INTERVALS[currentEffect]);
  uint16_t v = (uint16_t)(((uint32_t)base * 100UL) / speedPct);
  return v < 16 ? 16 : v;
}

static void initEffect(uint8_t e) {
  effectInit(e);
  effectUpdate(e);
  publish();
  lastEffectMs = millis();
}

static void publishBlank() {
  clearCpu();
  publish();
}

static void saveEE() {
  EEPROM.update(0, EE_MAGIC);
  EEPROM.update(1, currentEffect);
  EEPROM.update(2, brightness);
  EEPROM.update(3, speedPct);
}

static void loadEE() {
  if (EEPROM.read(0) != EE_MAGIC) return;
  uint8_t e = EEPROM.read(1);
  uint8_t b = EEPROM.read(2);
  uint8_t s = EEPROM.read(3);
  if (e < NUM_EFFECTS) currentEffect = e;
  if (b >= 1 && b <= PWM_STEPS) brightness = b;
  if (s >= 50 && s <= 200) speedPct = s;
}

// ================= NÚT =================
static const uint8_t BTN_PINS[7] = { A0, A1, A2, A3, A4, A5, PIN_AUTO };
static uint8_t btnRaw[7];
static uint8_t btnStable[7];
static unsigned long btnTime[7];
static unsigned long btnHold[7];
static bool btnDown[7];

static void onPress(uint8_t i) {
  if (i < 4) {
    uint8_t base = (uint8_t)(i * 5);
    if (currentEffect >= base && currentEffect < base + 5)
      currentEffect = (uint8_t)(base + (currentEffect - base + 1) % 5);
    else
      currentEffect = base;
    autoMode = false;
    offMode = false;
    initEffect(currentEffect);
    saveEE();
    return;
  }
  if (i == 4) {
    offMode = !offMode;
    if (offMode) publishBlank();
    else lastEffectMs = 0;
    return;
  }
  if (i == 5) {
    currentEffect = 0;
    offMode = false;
    autoMode = false;
    initEffect(0);
    saveEE();
    return;
  }
  autoMode = !autoMode;
  offMode = false;
  if (autoMode) lastAutoMs = millis();
}

static void pollButtons() {
  unsigned long now = millis();
  for (uint8_t i = 0; i < 7; i++) {
    uint8_t r = digitalRead(BTN_PINS[i]);
    if (r != btnRaw[i]) {
      btnRaw[i] = r;
      btnTime[i] = now;
    }
    if (now - btnTime[i] < 25) continue;
    if (r == btnStable[i]) continue;
    btnStable[i] = r;
    if (r == LOW) {
      onPress(i);
      btnDown[i] = true;
      btnHold[i] = now;
    } else {
      btnDown[i] = false;
    }
  }
  for (uint8_t i = 0; i < 4; i++) {
    if (!btnDown[i]) continue;
    if (now - btnHold[i] >= 480) {
      onPress(i);
      btnHold[i] = now - 220;
    }
  }
}

// ================= SERIAL =================
//   e0..e19   chọn hiệu ứng
//   b1..b4    độ sáng PWM
//   s50..s200 tốc độ (100 = đúng khoảng trong bảng)
//   a tắt/bật AUTO    o tắt/bật khối    r về hiệu ứng 0    ? trợ giúp

static void printStatus() {
  Serial.print(F("fx "));
  Serial.print(currentEffect);
  Serial.print(F("  b "));
  Serial.print(brightness);
  Serial.print(F("  s "));
  Serial.println(speedPct);
}

static void execCmd(char *s) {
  while (*s == ' ') s++;
  if (!*s) return;
  char cmd = s[0];
  int val = atoi(s + 1);
  if (cmd == 'e' && val >= 0 && val < NUM_EFFECTS) {
    currentEffect = (uint8_t)val;
    offMode = false;
    autoMode = false;
    initEffect(currentEffect);
    saveEE();
  } else if (cmd == 'b' && val >= 1 && val <= PWM_STEPS) {
    brightness = (uint8_t)val;
    saveEE();
  } else if (cmd == 's' && val >= 50 && val <= 200) {
    speedPct = (uint8_t)val;
    saveEE();
  } else if (cmd == 'a') {
    autoMode = !autoMode;
    offMode = false;
    if (autoMode) lastAutoMs = millis();
  } else if (cmd == 'o') {
    offMode = !offMode;
    if (offMode) publishBlank();
    else lastEffectMs = 0;
  } else if (cmd == 'r') {
    currentEffect = 0;
    offMode = false;
    autoMode = false;
    initEffect(0);
    saveEE();
  } else {
    Serial.println(F("e0-19  b1-4  s50-200  a  o  r"));
  }
  printStatus();
}

static void handleSerial() {
  static char buf[8];
  static uint8_t n = 0;
  while (Serial.available()) {
    char c = (char)Serial.read();
    if (c == '\n' || c == '\r') {
      buf[n] = 0;
      if (n) execCmd(buf);
      n = 0;
    } else if (n < sizeof(buf) - 1) {
      buf[n++] = c;
    }
  }
}

static void handleAuto() {
  if (!autoMode || offMode) return;
  unsigned long every = (8000UL * 100UL) / speedPct;
  if (millis() - lastAutoMs < every) return;
  lastAutoMs = millis();
  currentEffect = (uint8_t)((currentEffect + 1) % NUM_EFFECTS);
  initEffect(currentEffect);
}

// ================= QUÉT LỚP =================
// Timer2 CTC @ 16 kHz. Mỗi lớp gồm 2 pha cột × 4 nấc PWM → 250 Hz cả khối.
// Pha cột che một nửa bit: đỉnh dòng và dòng mỗi vỏ 595 giảm một nửa.
static inline void layersOff() {
  PORTD &= (uint8_t)~0xFC;   // D2..D7
  PORTB &= (uint8_t)~0x03;   // D8, D9
}

static inline void layerOn(uint8_t layer) {
  if (layer < 6) PORTD |= (uint8_t)(1u << (layer + 2));
  else PORTB |= (uint8_t)(1u << (layer - 6));
}

ISR(TIMER2_COMPA_vect) {
  static uint8_t layer = 0;
  static uint8_t phase = 0;
  static uint8_t pwm = 0;

  layersOff();

  if (pwm == 0) {
#if COLUMN_SPLIT
    uint8_t mask = phase ? 0xF0 : 0x0F;
#else
    uint8_t mask = 0xFF;
#endif
    uint8_t *row = fb[isrBuf][layer];
    for (uint8_t i = 0; i < 8; i++) {
      SPDR = row[i] & mask;
      while (!(SPSR & _BV(SPIF))) { }
      (void)SPDR;                 // xóa SPIF — thiếu dòng này là lỗi bản cũ
    }
    PORTB |= _BV(2);              // D10, cạnh lên của RCLK chốt 595
    PORTB &= ~_BV(2);
  }

  if (pwm < brightness) layerOn(layer);

  if (++pwm >= PWM_STEPS) {
    pwm = 0;
#if COLUMN_SPLIT
    if (++phase >= 2) {
      phase = 0;
      layer = (uint8_t)((layer + 1) & 7);
    }
#else
    layer = (uint8_t)((layer + 1) & 7);
#endif
  }
}

static void startScan() {
  noInterrupts();
  TCCR2A = 0;
  TCCR2B = 0;
  TCNT2 = 0;
  OCR2A = 124;             // 16 MHz / 8 / 125 = 16 kHz
  TCCR2A = _BV(WGM21);     // CTC
  TCCR2B = _BV(CS21);      // prescaler 8
  TIMSK2 = _BV(OCIE2A);
  interrupts();
}

// ================= SETUP / LOOP =================
void setup() {
  // Đọc nhiễu chân A0 trước khi bật kéo lên, để random() không lặp.
  randomSeed(analogRead(A0));

  Serial.begin(115200);
  Serial.println(F("LED cube 8x8x8 v2"));
#if COLUMN_SPLIT
  Serial.println(F("column split ON  (safe on Uno USB)"));
#else
  Serial.println(F("column split OFF (needs external 5V)"));
#endif

  for (uint8_t i = 2; i <= 9; i++) {
    pinMode(i, OUTPUT);
    digitalWrite(i, LOW);
  }

  pinMode(PIN_LATCH, OUTPUT);
  digitalWrite(PIN_LATCH, LOW);
  pinMode(11, OUTPUT);
  pinMode(13, OUTPUT);
  SPI.begin();
  SPI.setClockDivider(SPI_CLOCK_DIV2);   // 8 MHz

  for (uint8_t i = 0; i < 7; i++) {
    pinMode(BTN_PINS[i], INPUT_PULLUP);
    btnRaw[i] = btnStable[i] = digitalRead(BTN_PINS[i]);
    btnTime[i] = 0;
    btnDown[i] = false;
  }

  loadEE();
  memset(fb, 0, sizeof(fb));
  startScan();

  // Quét thử: mỗi lớp một vạch. Nhìn là biết transistor / 595 nào chết.
  for (uint8_t z = 0; z < 8; z++) {
    clearCpu();
    for (uint8_t y = 0; y < 8; y++) fb[cpuBuf][z][y] = 0xFF;
    publish();
    delay(60);
  }

  initEffect(currentEffect);
  printStatus();
  Serial.println(F("e0-19  b1-4  s50-200  a  o  r"));
}

void loop() {
  pollButtons();
  handleSerial();
  handleAuto();
  if (offMode) return;

  unsigned long now = millis();
  if (now - lastEffectMs >= scaledInterval()) {
    lastEffectMs = now;
    effectUpdate(currentEffect);
    publish();
  }
}
