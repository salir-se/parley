// Parley teaser: 20 seconds, 24 frames a second, five scenes. Build it with render.sh.
//   ./animate <language>           writes raw BGRA frames to stdout, for ffmpeg
//   ./animate <language> preview   writes a few frames as PNG files instead
// Languages: 0 English, 1 Swedish, 2 Russian.
#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <fstream>
#include <string>
#include <vector>

// Declared by hand, so a build needs only libcairo.so.2 and not the development package.
struct cairo_t;
struct cairo_surface_t;
struct cairo_pattern_t;
struct cairo_text_extents_t { double x_bearing, y_bearing, width, height, x_advance, y_advance; };
extern "C" {
cairo_surface_t* cairo_image_surface_create(int format, int width, int height);
cairo_surface_t* cairo_image_surface_create_from_png(const char* path);
unsigned char* cairo_image_surface_get_data(cairo_surface_t*);
void cairo_surface_flush(cairo_surface_t*);
int cairo_surface_write_to_png(cairo_surface_t*, const char* path);

cairo_t* cairo_create(cairo_surface_t*);
void cairo_destroy(cairo_t*);
void cairo_save(cairo_t*);
void cairo_restore(cairo_t*);
void cairo_translate(cairo_t*, double x, double y);
void cairo_rotate(cairo_t*, double radians);
void cairo_scale(cairo_t*, double x, double y);

void cairo_new_path(cairo_t*);
void cairo_close_path(cairo_t*);
void cairo_move_to(cairo_t*, double x, double y);
void cairo_line_to(cairo_t*, double x, double y);
void cairo_arc(cairo_t*, double x, double y, double radius, double from, double to);
void cairo_rectangle(cairo_t*, double x, double y, double width, double height);
void cairo_clip(cairo_t*);
void cairo_fill(cairo_t*);
void cairo_stroke(cairo_t*);
void cairo_paint(cairo_t*);
void cairo_set_line_width(cairo_t*, double width);

void cairo_set_source(cairo_t*, cairo_pattern_t*);
void cairo_set_source_rgba(cairo_t*, double red, double green, double blue, double alpha);
void cairo_set_source_surface(cairo_t*, cairo_surface_t*, double x, double y);
cairo_pattern_t* cairo_pattern_create_radial(double x0, double y0, double r0, double x1, double y1, double r1);
void cairo_pattern_add_color_stop_rgba(cairo_pattern_t*, double offset, double red, double green, double blue, double alpha);
void cairo_pattern_destroy(cairo_pattern_t*);

void cairo_select_font_face(cairo_t*, const char* family, int slant, int weight);
void cairo_set_font_size(cairo_t*, double size);
void cairo_text_extents(cairo_t*, const char* text, cairo_text_extents_t*);
void cairo_show_text(cairo_t*, const char* text);
}

using std::string;

const int CAIRO_FORMAT_ARGB32 = 0;
const int CAIRO_FONT_WEIGHT_BOLD = 1;
const double PI = M_PI;

const int WIDTH = 1080, HEIGHT = 1350;
const double CENTER_X = 540, CENTER_Y = 675;

const int FRAMES_PER_SECOND = 24;
const int SECONDS_PER_SCENE = 4;
const int FRAMES_PER_SCENE = FRAMES_PER_SECOND * SECONDS_PER_SCENE;

const int GOLD = 0xf5c775, PAPER = 0xfff0cc, WHITE = 0xfffaeb, INK = 0x102c2e, DEEP = 0x071c21;

enum Language { ENGLISH, SWEDISH, RUSSIAN };
enum class Person { ALEX, MAYA };
enum Sheet { SELLER_SHEET, BUYER_SHEET };
/** The pictures on a sheet, row by row. The last one is a portrait of the other player. */
enum Picture { ASK, BENEFIT, PROOF, PRICE, SIGN, PORTRAIT };

// Set once in main() and only read after that.
cairo_t* canvas;
Language language;
cairo_surface_t* sheets[2];
std::vector<string> qrRows;

string tr(const string& english, const string& swedish, const string& russian) {
  if (language == ENGLISH) return english;
  if (language == SWEDISH) return swedish;
  return russian;
}

// ---- Timing: each goes from 0 to 1 while `t` passes from `start` to `start + duration`.

double clamp01(double x) { return std::min(1., std::max(0., x)); }

double progress(double t, double start, double duration) { return clamp01((t - start) / duration); }

double easeInOut(double t, double start, double duration) {
  double p = progress(t, start, duration);
  return p * p * (3 - 2 * p);
}

double easeOut(double t, double start, double duration) {
  return 1 - std::pow(1 - progress(t, start, duration), 4);
}

/** Shoots a little past 1 before it settles. */
double popIn(double t, double start, double duration) {
  double p = progress(t, start, duration) - 1;
  return 1 + 2.35 * p * p * p + 1.35 * p * p;
}

// ---- Drawing tools

struct Rgb {
  double red, green, blue;
  explicit Rgb(int hex) : red((hex >> 16) / 255.), green(((hex >> 8) & 255) / 255.), blue((hex & 255) / 255.) {}
};

/** Moves, turns and scales the canvas until the end of the block. */
class Placement {
 public:
  Placement(double x, double y, double degrees = 0, double scale = 1) {
    cairo_save(canvas);
    cairo_translate(canvas, x, y);
    cairo_rotate(canvas, degrees * PI / 180);
    cairo_scale(canvas, scale, scale);
  }
  ~Placement() { cairo_restore(canvas); }
  Placement(const Placement&) = delete;
  Placement& operator=(const Placement&) = delete;
};

void setColor(int color, double alpha = 1) {
  Rgb rgb(color);
  cairo_set_source_rgba(canvas, rgb.red, rgb.green, rgb.blue, alpha);
}

void stroke(int color, double width, double alpha = 1) {
  setColor(color, alpha);
  cairo_set_line_width(canvas, width);
  cairo_stroke(canvas);
}

void fill(int color, double alpha = 1) {
  setColor(color, alpha);
  cairo_fill(canvas);
}

void diskPath(double x, double y, double radius) {
  cairo_new_path(canvas);
  cairo_arc(canvas, x, y, radius, 0, 2 * PI);
}

void rectPath(double x, double y, double width, double height, double radius = 0) {
  cairo_new_path(canvas);
  if (radius == 0) {
    cairo_rectangle(canvas, x, y, width, height);
    return;
  }
  double right = x + width, bottom = y + height;
  cairo_arc(canvas, right - radius, y + radius, radius, -PI / 2, 0);
  cairo_arc(canvas, right - radius, bottom - radius, radius, 0, PI / 2);
  cairo_arc(canvas, x + radius, bottom - radius, radius, PI / 2, PI);
  cairo_arc(canvas, x + radius, y + radius, radius, PI, PI * 1.5);
  cairo_close_path(canvas);
}

void fillDisk(double x, double y, double radius, int color, double alpha = 1) {
  diskPath(x, y, radius);
  fill(color, alpha);
}

void strokeDisk(double x, double y, double radius, int color, double width, double alpha = 1) {
  diskPath(x, y, radius);
  stroke(color, width, alpha);
}

void fillRect(double x, double y, double width, double height, double radius, int color, double alpha = 1) {
  rectPath(x, y, width, height, radius);
  fill(color, alpha);
}

void strokeRect(double x, double y, double width, double height, double radius, int color, double lineWidth,
                double alpha = 1) {
  rectPath(x, y, width, height, radius);
  stroke(color, lineWidth, alpha);
}

void drawLine(double x1, double y1, double x2, double y2, int color, double width, double alpha = 1) {
  cairo_move_to(canvas, x1, y1);
  cairo_line_to(canvas, x2, y2);
  stroke(color, width, alpha);
}

enum class Lettering { STORY, LABEL, ITALIC, BRAND };

/** Fraunces and DM Sans have no Cyrillic letters, so Russian uses Lora and Inter. */
const char* fontFamily(Lettering lettering) {
  bool isCyrillic = language == RUSSIAN && lettering != Lettering::BRAND;
  if (lettering == Lettering::LABEL) return isCyrillic ? "Inter" : "DM Sans";
  return isCyrillic ? "Lora" : "Fraunces";
}

/** Draws text centred on a point, and smaller when it is wider than `maxWidth`. */
void drawText(const string& text, double x, double y, double size, int color = WHITE,
              Lettering lettering = Lettering::STORY, double maxWidth = 940, double alpha = 1) {
  int slant = lettering == Lettering::ITALIC ? 1 : 0;
  cairo_select_font_face(canvas, fontFamily(lettering), slant, CAIRO_FONT_WEIGHT_BOLD);
  cairo_set_font_size(canvas, size);
  cairo_text_extents_t box;
  cairo_text_extents(canvas, text.c_str(), &box);
  if (box.width > maxWidth) {
    cairo_set_font_size(canvas, size * maxWidth / box.width);
    cairo_text_extents(canvas, text.c_str(), &box);
  }
  setColor(color, alpha);
  cairo_move_to(canvas, x - box.width / 2 - box.x_bearing, y - box.height / 2 - box.y_bearing);
  cairo_show_text(canvas, text.c_str());
}

/** Draws one picture from a sheet, cropped to fill the box around (x, y). */
void drawPicture(Sheet sheet, Picture picture, double x, double y, double width, double height,
                 double zoom = 1, double radius = 0) {
  const int columnWidth = 627, rowHeight = 418;
  // The face in the portrait is left of the middle.
  int focusX = picture == PORTRAIT ? 272 : 313;
  int focusY = 209;

  Placement placement(x, y);
  rectPath(-width / 2, -height / 2, width, height, radius);
  cairo_clip(canvas);
  // Slightly less than a full cell, so the next picture never shows at the edge.
  double scale = std::max(width / 620., height / 411.) * zoom;
  cairo_scale(canvas, scale, scale);
  cairo_set_source_surface(canvas, sheets[sheet], -columnWidth * (picture % 2) - focusX,
                           -rowHeight * (picture / 2) - focusY);
  cairo_paint(canvas);
}

// ---- Props that several scenes share

/** The four-pointed star from the Parley logo. */
void drawSparkle(double x, double y, double radius, int color, double alpha = 1) {
  Placement placement(x, y);
  cairo_new_path(canvas);
  for (int point = 0; point < 8; point++) {
    double angle = point * PI / 4;
    double reach = point % 2 ? .28 * radius : radius;
    cairo_line_to(canvas, reach * std::cos(angle) * .8, reach * std::sin(angle));
  }
  cairo_close_path(canvas);
  fill(color, alpha);
}

void drawLogo(double y, double scale = 1) {
  Placement placement(CENTER_X, y, 0, scale);
  for (int i = -1; i <= 1; i++) {
    Placement card(-146 + i * 12, -1 + 3 * i, i * 19);
    fillRect(-21, -32, 42, 64, 5, INK);
    strokeRect(-21, -32, 42, 64, 5, GOLD, 3);
    if (i == 1) drawSparkle(0, 0, 15, GOLD);
  }
  drawText("Parley", 43, 0, 83, WHITE, Lettering::BRAND, 259);
}

void drawDivider(double y, double halfWidth = 230) {
  for (int direction : {-1, 1}) {
    drawLine(CENTER_X + direction * 29, y, CENTER_X + direction * halfWidth, y, GOLD, 1.7, .58);
  }
  drawSparkle(CENTER_X, y, 17, GOLD);
}

void drawBadge(const string& text, double x, double y, double width, int color = 0x16353b) {
  fillRect(x - width / 2, y - 29, width, 58, 14, color);
  strokeRect(x - width / 2, y - 29, width, 58, 14, GOLD, 2);
  drawText(text, x, y, 27, WHITE, Lettering::LABEL, width - 26);
}

void drawPortrait(Person person, double x, double y, double radius, double degrees = 0) {
  // Each sheet shows the person its player talks to.
  Sheet sheet = person == Person::MAYA ? SELLER_SHEET : BUYER_SHEET;

  Placement placement(x, y, degrees, radius / 210.);
  fillDisk(0, 8, 224, 0x000909, .42);
  fillDisk(0, 0, 220, DEEP);
  strokeDisk(0, 0, 220, GOLD, 2.4);
  {
    Placement clipped(0, 0);
    diskPath(0, 0, 209);
    cairo_clip(canvas);
    drawPicture(sheet, PORTRAIT, 0, 0, 420, 420);
  }
  strokeDisk(0, 0, 210, GOLD, 6);
}

void drawRays(double x, double y, double radius, double degrees) {
  Placement placement(x, y, degrees);
  for (int ray = 0; ray < 60; ray++) {
    bool isLong = ray % 3 == 0;
    Placement turned(0, 0, ray * 6);
    drawLine(0, radius, 0, radius + (isLong ? 55 : 28), GOLD, isLong ? 3 : 1.6, .72);
  }
}

/** The words on a card. A card without them shows a star instead. */
struct CardText {
  string label, firstLine, secondLine;
};

int suitColor(Picture suit) {
  const int colors[] = {0x09655f, 0x284e8c, 0x944316, 0x6d4786, 0x932c32};
  return colors[suit];
}

void drawCheckMark() {
  strokeRect(-220, -296, 440, 590, 34, 0xffdf83, 6);
  fillDisk(191, -267, 43, GOLD);
  strokeDisk(191, -267, 43, INK, 3);
  drawLine(172, -265, 187, -251, INK, 7);
  drawLine(184, -251, 211, -282, INK, 7);
}

void drawCard(Picture suit, double x, double y, double degrees, double scale, const CardText& text = {},
              bool isChosen = false) {
  Placement placement(x, y, degrees, scale);
  for (int layer = 1; layer <= 6; layer++) {
    fillRect(-213 - 2 * layer, -285 + layer, 426 + 4 * layer, 570 + 4 * layer, 29 + layer * 2, 0x031113, .12);
  }
  fillRect(-214, -282, 428, 577, 29, 0x80552d);
  fillRect(-214, -290, 428, 577, 29, GOLD);
  fillRect(-208, -284, 416, 564, 25, PAPER);
  strokeRect(-208, -284, 416, 564, 25, 0x533719, 3);
  {
    Placement clipped(0, 0);
    rectPath(-201, -277, 402, 550, 19);
    cairo_clip(canvas);
    drawPicture(SELLER_SHEET, suit, 0, -133, 404, 290, 1.025);
  }
  strokeRect(-201, -277, 402, 550, 19, 0x7d522a, 1.5);

  if (text.label.empty()) {
    drawSparkle(0, 148, 63, 0xb47731);
    strokeDisk(0, 148, 77, 0xb47731, 2);
  } else {
    drawBadge(text.label, 0, 12, 310, suitColor(suit));
    drawText(text.firstLine, 0, 104, 53, INK, Lettering::STORY, 365);
    drawText(text.secondLine, 0, 166, 53, INK, Lettering::STORY, 365);
    drawSparkle(0, 233, 15, 0x94662a);
  }
  if (isChosen) drawCheckMark();
}

/** Five cards that spread out from the middle one. */
void drawFan(double x, double y, double scale, double t) {
  const Picture suits[] = {BENEFIT, ASK, PRICE, PROOF, SIGN};
  // From the outside in, so the middle card lies on top.
  for (int place : {-2, 2, -1, 1, 0}) {
    double spread = popIn(t, .08 * (2 - std::abs(place)), .62);
    double cardX = place * 166 * spread;
    drawCard(suits[place + 2], x + cardX * scale, y + (33 * place * place + 540 * (1 - spread)) * scale,
             place * 13 * spread, scale * .82);
  }
}

// ---- Background

void addColorStop(cairo_pattern_t* gradient, double offset, int color) {
  Rgb rgb(color);
  cairo_pattern_add_color_stop_rgba(gradient, offset, rgb.red, rgb.green, rgb.blue, 1);
}

/** A dark green glow with film grain. */
cairo_surface_t* createBackdrop() {
  cairo_surface_t* backdrop = cairo_image_surface_create(CAIRO_FORMAT_ARGB32, WIDTH, HEIGHT);
  cairo_t* context = cairo_create(backdrop);
  cairo_pattern_t* glow = cairo_pattern_create_radial(530, 655, 15, 530, 600, 890);
  addColorStop(glow, 0, 0x276061);
  addColorStop(glow, .55, 0x103c40);
  addColorStop(glow, 1, 0x05151d);
  cairo_set_source(context, glow);
  cairo_paint(context);
  cairo_pattern_destroy(glow);
  cairo_destroy(context);

  cairo_surface_flush(backdrop);
  unsigned char* bytes = cairo_image_surface_get_data(backdrop);
  srand(48);  // A fixed seed, so every render has the same grain.
  for (int pixel = 0; pixel < WIDTH * HEIGHT; pixel++) {
    int grain = (rand() % 12 + rand() % 12 - 11) / 2;
    for (int channel = 0; channel < 3; channel++) bytes[pixel * 4 + channel] += grain;
  }
  return backdrop;
}

void drawDial(double degrees) {
  Placement placement(CENTER_X, 666, degrees);
  for (int radius : {425, 439, 497, 712}) strokeDisk(0, 0, radius, GOLD, 1.5, .135);
  for (int tick = 0; tick < 100; tick++) {
    Placement turned(0, 0, 3.6 * tick);
    drawLine(0, 439, 0, tick % 5 ? 449 : 468, GOLD, 1.5, .18);
  }
}

/** Gold dust that rises slowly, with a star here and there. */
void drawDust(double t) {
  for (int i = 0; i < 72; i++) {
    double x = 38 + std::fmod(i * 517.89 + 15 * std::sin(t * .8 + i), 1000.);
    double y = 1305 - std::fmod(160 + i * 129.5 + t * (14 + i % 14), 1260.);
    if (i % 9 == 0) {
      drawSparkle(x, y, 7 + 2 * std::sin(t * 4 + i), GOLD, .55);
    } else {
      fillDisk(x, y, 1 + i % 3, GOLD, .28 + .21 * std::sin(i + t * 3));
    }
  }
}

void drawBackground(cairo_surface_t* backdrop, double seconds) {
  cairo_set_source_surface(canvas, backdrop, 0, 0);
  cairo_paint(canvas);
  drawDial(seconds * 2);
  strokeRect(29, 29, 1022, 1292, 45, GOLD, 1.6, .47);
  drawDust(seconds);
}

// ---- Scenes: `t` is the number of seconds since the scene began

void sceneCheaperOffer(double t) {
  drawLogo(132, .85);
  double radius = 239 + 9 * std::sin(t * 1.15) + 8 * easeInOut(t, 0, 3);
  drawRays(CENTER_X, 517, radius + 19, t * 5);
  drawPortrait(Person::MAYA, CENTER_X, 517, radius, -4 + 4 * easeOut(t, 0, .6));
  drawBadge(tr("MAYA  /  BUYER", "MAYA  /  KÖPARE", "МАЙЯ  /  ПОКУПАТЕЛЬ"), CENTER_X, 777, 362);

  double opening = easeOut(t, .05, .48);
  drawText(tr("“They’re", "”De är", "«У них"), CENTER_X, 906 + 30 * (1 - opening), 76, WHITE,
           Lettering::STORY, 900, opening);
  double offer = popIn(t, .32, .56);
  {
    Placement placement(CENTER_X, 1020 + 75 * (1 - offer), 0, .87 + .13 * offer);
    drawText(tr("20% cheaper.", "20 % billigare.", "на 20% дешевле."), 0, 0, 115, GOLD,
             Lettering::STORY, 935, clamp01(offer));
  }
  double question = easeOut(t, 1.42, .55);
  drawText(tr("Can you match it?”", "Kan ni matcha priset?”", "Сделаете такую скидку?»"), CENTER_X,
           1160 + 36 * (1 - question), 60, WHITE, Lettering::STORY, 920, question);
  drawDivider(1254);
}

void sceneChooseCard(double t) {
  drawLogo(130, .76);
  drawText(tr("Your move.", "Ditt drag.", "Ваш ход."), CENTER_X, 315, 120, WHITE, Lettering::STORY, 910);
  drawDivider(431);

  double left = popIn(t, .04, .62);
  double right = popIn(t, .26, .6);
  double choice = popIn(t, 2.27, .6);
  CardText cutPrice = {tr("OFFER", "ANBUD", "УСЛОВИЯ"), tr("Cut the", "Sänk", "Снизить"),
                       tr("price", "priset", "цену")};
  CardText askQuestion = {tr("DISCOVERY", "BEHOV", "ВОПРОС"), tr("Ask a", "Ställ en", "Задать"),
                          tr("question", "fråga", "вопрос")};
  drawCard(PRICE, 289 - 600 * (1 - left) - 95 * choice, 818 + 50 * choice, -9 - 20 * (1 - left) - 9 * choice,
           .97 - .13 * choice, cutPrice);
  drawCard(ASK, 784 + 600 * (1 - right) - 137 * choice, 813 - 38 * choice,
           8 + 20 * (1 - right) - 11 * choice, .97 + .145 * choice, askQuestion, choice > .67);

  if (choice < .95) {
    fillDisk(532, 804, 56, INK);
    strokeDisk(532, 804, 55, GOLD, 3);
    drawText(tr("or", "eller", "или"), 532, 805, 39, PAPER, Lettering::ITALIC, 92);
  }
  if (choice > .4) drawSparkle(861, 615, 36 * std::sin(PI * progress(t, 2.4, .8)), WHITE);
  drawText(tr("Which card would you play?", "Vilket kort väljer du?", "Какую карту сыграете?"), CENTER_X,
           1210, 43, PAPER, Lettering::LABEL, 915);
}

void sceneFindClue(double t) {
  drawLogo(130, .76);
  {
    double alex = easeOut(t, 0, .5);
    Placement slide((alex - 1) * 1100, 0);
    drawPortrait(Person::ALEX, 208, 399, 123);
    drawText(tr("ALEX  /  SELLER", "ALEX  /  SÄLJARE", "АЛЕКС  /  ПРОДАВЕЦ"), 677, 296, 29, GOLD,
             Lettering::LABEL, 568);
    drawText(tr("“Do they cover", "”Får ni hjälp", "«А по выходным"), 677, 394, 71, WHITE,
             Lettering::STORY, 624);
    drawText(tr("weekends too?”", "på helgerna också?”", "они помогают?»"), 677, 489, 71, WHITE,
             Lettering::STORY, 624);
  }
  drawDivider(656, 395);
  {
    double maya = easeOut(t, 2, .48);
    Placement slide((1 - maya) * 1130, 0);
    drawPortrait(Person::MAYA, 861, 887, 123);
    drawText(tr("MAYA  /  BUYER", "MAYA  /  KÖPARE", "МАЙЯ  /  ПОКУПАТЕЛЬ"), 402, 776, 29, GOLD,
             Lettering::LABEL, 585);
    drawText(tr("“Hang on…", "”Vänta lite…", "«Секунду…"), 402, 875, 76, WHITE, Lettering::STORY, 630);
    drawText(tr("No, they don’t.”", "Nej, det får vi inte.”", "Нет, только в будни.»"), 402, 970, 69, GOLD,
             Lettering::STORY, 620);
  }

  bool isMayaThinking = t < 1.99;
  if (isMayaThinking) {
    for (int dot = 0; dot < 3; dot++) {
      fillDisk(496 + dot * 44, 888 + 8 * std::sin(dot * 2.5 + t * 10), 10, GOLD, .7);
    }
  }
  double clue = popIn(t, 2.9, .44);
  if (clue > .01) {
    Placement placement(CENTER_X, 1182, 0, clue);
    drawBadge(tr("CLUE FOUND", "LEDTRÅD HITTAD", "ПОДСКАЗКА НАЙДЕНА"), 0, 0, 415, 0x146257);
  }
}

void drawDealStamp(double scale) {
  Placement placement(CENTER_X, 1180, -5, scale);
  fillRect(-241, -65, 482, 130, 16, INK);
  strokeRect(-241, -65, 482, 130, 16, GOLD, 5);
  strokeRect(-231, -55, 462, 110, 10, GOLD, 2);
  drawText(tr("DEAL!", "KLART!", "ПО РУКАМ!"), 0, 0, 77, PAPER, Lettering::STORY, 431);
}

/** Stars that fly up from the stamp and fall again. */
void drawConfetti(double t) {
  for (int i = 0; i < 35; i++) {
    double flight = progress(t, i * .005, 1.44);
    double distance = 370 * std::sqrt(flight) + 125;
    double x = CENTER_X + std::cos(i * 8) * distance;
    double y = 1130 - distance * (.5 + std::sin(i * 65)) + 450 * flight * flight;
    drawSparkle(x, y, 13 * std::sin(flight * PI), GOLD);
  }
}

void sceneDeal(double t) {
  drawLogo(127, .75);
  {
    double picture = popIn(t, 0, .55);
    Placement placement(CENTER_X, 531 + (1 - picture) * 615, -7 * (1 - picture), .9 + .12 * picture + .012 * t);
    fillRect(-431, -278, 862, 556, 40, GOLD);
    drawPicture(SELLER_SHEET, PRICE, 0, 0, 846, 540, 1.07, 33);
    strokeRect(-412, -259, 824, 518, 23, PAPER, 2, .8);
  }
  double yourGain = easeOut(t, .5, .5);
  drawText(tr("You keep your price.", "Du behåller ditt pris.", "Вы сохраняете цену."), CENTER_X,
           929 + 38 * (1 - yourGain), 73, WHITE, Lettering::STORY, 938, yourGain);
  double theirGain = easeOut(t, 1.4, .42);
  drawText(tr("They get weekend support.", "De får hjälp på helgen.", "Им помогут и в выходные."), CENTER_X,
           1028 + 35 * (1 - theirGain), 70, GOLD, Lettering::STORY, 940, theirGain);

  double stamp = popIn(t, 2.17, .54);
  if (stamp > .02) drawDealStamp(stamp);
  drawConfetti(t - 2.3);
}

void drawQrCode(double x, double y, double scale) {
  const double moduleSize = 7;
  const int quietZone = 4;  // Scanners need this many empty modules on each side.
  // Modules overlap a little, so no light lines show between them.
  const double overlap = .3;

  int count = qrRows.size();
  double size = (count + 2 * quietZone) * moduleSize;
  Placement placement(x, y, 0, scale);
  fillRect(-size / 2, -size / 2, size, size, 16, 0xfffdf4);
  for (int row = 0; row < count; row++) {
    for (int column = 0; column < count; column++) {
      if (qrRows[row][column] != '1') continue;
      fillRect((column - count * .5) * moduleSize, (row - count * .5) * moduleSize, moduleSize + overlap,
               moduleSize + overlap, 0, 0x071a20);
    }
  }
}

void sceneInvitation(double t) {
  drawLogo(226, 1.75);
  drawDivider(387, 309);
  drawText(tr("Want to play?", "Ska vi spela?", "Сыграем?"), CENTER_X, 509, 93, WHITE, Lettering::STORY, 914);
  drawText(tr("Scan to play the card game", "Skanna för att spela kortspelet", "Сканируйте код для игры"),
           CENTER_X, 614, 36, GOLD, Lettering::LABEL);
  double code = popIn(t, 0, .65);
  drawQrCode(CENTER_X, 828 + (1 - code) * 200, .9 + .1 * code);
  drawFan(CENTER_X, 1271, 1.08, t);
}

// ---- The film

using Scene = void (*)(double t);
const Scene SCENES[] = {sceneCheaperOffer, sceneChooseCard, sceneFindClue, sceneDeal, sceneInvitation};
const int SCENE_COUNT = 5;
const int FRAME_COUNT = SCENE_COUNT * FRAMES_PER_SCENE;
const std::vector<int> PREVIEW_FRAMES = {66, 135, 225, 280, 361, 444};

void drawScene(int frame) {
  int scene = frame / FRAMES_PER_SCENE;
  double t = frame / double(FRAMES_PER_SECOND) - SECONDS_PER_SCENE * scene;
  // A slow zoom, except on the last scene, where the QR code should stay still.
  bool isLast = scene == SCENE_COUNT - 1;
  Placement zoom(CENTER_X, CENTER_Y, 0, isLast ? 1 : 1 + .018 * t / SECONDS_PER_SCENE);
  cairo_translate(canvas, -CENTER_X, -CENTER_Y);
  SCENES[scene](t);
}

/** A dark panel that sweeps across the picture and hides the cut between two scenes. */
void drawWipe(int frame) {
  const int framesBeforeCut = 5, wipeFrames = 11;
  int cut = (frame + framesBeforeCut) / FRAMES_PER_SCENE;
  int step = (frame + framesBeforeCut) % FRAMES_PER_SCENE;
  bool isBetweenScenes = cut > 0 && cut < SCENE_COUNT;
  if (!isBetweenScenes || step >= wipeFrames) return;

  Placement placement(-550 + step * 220, CENTER_Y, -19);
  fillRect(-795, -1220, 1590, 2440, 0, GOLD);
  fillRect(-760, -1220, 1520, 2440, 0, 0x0c282d);
  strokeRect(-720, -1220, 1440, 2440, 0, GOLD, 3);
  drawSparkle(0, 0, 107, PAPER);
}

/** The file holds the number of rows, then each row as zeros and ones. */
std::vector<string> readQrCode(const char* path) {
  std::ifstream file(path);
  int count = 0;
  file >> count;
  std::vector<string> rows(count);
  for (string& row : rows) file >> row;
  return rows;
}

void writePreview(cairo_surface_t* picture, int frame) {
  // The added 1000 keeps the files in order when they are sorted by name.
  string path = "s" + std::to_string(language) + "_" + std::to_string(frame + 1000) + ".png";
  cairo_surface_write_to_png(picture, path.c_str());
}

int main(int argc, char** argv) {
  language = Language(atoi(argv[1]));
  bool isPreview = argc > 2;

  qrRows = readQrCode("qr.txt");
  sheets[SELLER_SHEET] = cairo_image_surface_create_from_png("atlas.png");
  sheets[BUYER_SHEET] = cairo_image_surface_create_from_png("buyer.png");
  cairo_surface_t* backdrop = createBackdrop();
  cairo_surface_t* picture = cairo_image_surface_create(CAIRO_FORMAT_ARGB32, WIDTH, HEIGHT);
  canvas = cairo_create(picture);

  for (int frame = 0; frame < FRAME_COUNT; frame++) {
    bool isPreviewFrame = std::count(PREVIEW_FRAMES.begin(), PREVIEW_FRAMES.end(), frame) > 0;
    if (isPreview && !isPreviewFrame) continue;

    drawBackground(backdrop, frame / double(FRAMES_PER_SECOND));
    drawScene(frame);
    drawWipe(frame);
    cairo_surface_flush(picture);
    if (isPreview) {
      writePreview(picture, frame);
    } else {
      fwrite(cairo_image_surface_get_data(picture), 1, 4 * WIDTH * HEIGHT, stdout);
    }
  }
}
