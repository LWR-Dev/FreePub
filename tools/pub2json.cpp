// pub2json: reads a Microsoft Publisher file with libmspub and writes a JSON list of drawing events.
// Each event: {"e":"name","p":{...properties...}} ; text events carry "t".
#include <librevenge/librevenge.h>
#include <librevenge-stream/librevenge-stream.h>
#include <libmspub/libmspub.h>
#include <string>
#include <cstdio>
#include <cstdlib>

using namespace librevenge;

static void jstr(std::string &o, const char *s) {
  o += '"';
  for (const unsigned char *p = (const unsigned char *)s; *p; ++p) {
    unsigned char c = *p;
    if (c == '"') o += "\\\"";
    else if (c == '\\') o += "\\\\";
    else if (c == '\n') o += "\\n";
    else if (c == '\r') o += "\\r";
    else if (c == '\t') o += "\\t";
    else if (c < 0x20) { char b[8]; snprintf(b, sizeof b, "\\u%04x", c); o += b; }
    else o += (char)c;
  }
  o += '"';
}

static void jprops(std::string &o, const RVNGPropertyList &pl);
static void jvec(std::string &o, const RVNGPropertyListVector &v) {
  o += '[';
  for (unsigned long i = 0; i < v.count(); ++i) { if (i) o += ','; jprops(o, v[i]); }
  o += ']';
}
static void jprops(std::string &o, const RVNGPropertyList &pl) {
  o += '{';
  bool first = true;
  RVNGPropertyList::Iter it(pl);
  for (it.rewind(); it.next();) {
    if (!first) o += ',';
    first = false;
    jstr(o, it.key());
    o += ':';
    if (it.child()) jvec(o, *it.child());
    else if (it()) jstr(o, it()->getStr().cstr());
    else o += "null";
  }
  o += '}';
}

class JsonPainter : public RVNGDrawingInterface {
public:
  std::string out;
  bool any = false;
  void ev(const char *name, const RVNGPropertyList *pl = nullptr, const char *text = nullptr) {
    out += any ? ",\n" : "[\n";
    any = true;
    out += "{\"e\":";
    jstr(out, name);
    if (pl) { out += ",\"p\":"; jprops(out, *pl); }
    if (text) { out += ",\"t\":"; jstr(out, text); }
    out += '}';
  }
#define EV(n) void n(const RVNGPropertyList &p) override { ev(#n, &p); }
#define EV0(n) void n() override { ev(#n); }
  EV(startDocument) EV0(endDocument) EV(setDocumentMetaData) EV(defineEmbeddedFont)
  EV(startPage) EV0(endPage) EV(startMasterPage) EV0(endMasterPage) EV(setStyle)
  EV(startLayer) EV0(endLayer) EV(startEmbeddedGraphics) EV0(endEmbeddedGraphics)
  EV(openGroup) EV0(closeGroup) EV(drawRectangle) EV(drawEllipse) EV(drawPolygon)
  EV(drawPolyline) EV(drawPath) EV(drawGraphicObject) EV(drawConnector)
  EV(startTextObject) EV0(endTextObject) EV(startTableObject) EV(openTableRow) EV0(closeTableRow)
  EV(openTableCell) EV0(closeTableCell) EV(insertCoveredTableCell) EV0(endTableObject)
  EV0(insertTab) EV0(insertSpace) EV0(insertLineBreak) EV(insertField)
  EV(openOrderedListLevel) EV(openUnorderedListLevel) EV0(closeOrderedListLevel) EV0(closeUnorderedListLevel)
  EV(openListElement) EV0(closeListElement) EV(defineParagraphStyle) EV(openParagraph) EV0(closeParagraph)
  EV(defineCharacterStyle) EV(openSpan) EV0(closeSpan) EV(openLink) EV0(closeLink)
  void insertText(const RVNGString &t) override { ev("insertText", nullptr, t.cstr()); }
};

static std::string g_result;

extern "C" {
// Returns a pointer to a NUL-terminated JSON string, or an error JSON.
const char *pub_to_json(const unsigned char *data, unsigned long len) {
  RVNGStringStream input(data, len);
  if (!libmspub::MSPUBDocument::isSupported(&input)) { g_result = "{\"error\":\"unsupported\"}"; return g_result.c_str(); }
  JsonPainter painter;
  input.seek(0, RVNG_SEEK_SET);
  if (!libmspub::MSPUBDocument::parse(&input, &painter)) { g_result = "{\"error\":\"parse\"}"; return g_result.c_str(); }
  g_result = painter.any ? painter.out + "\n]" : "[]";
  return g_result.c_str();
}
}

#ifndef __EMSCRIPTEN__
int main(int argc, char **argv) {
  if (argc < 2) return 1;
  FILE *f = fopen(argv[1], "rb");
  if (!f) return 1;
  std::string buf;
  char tmp[65536];
  size_t n;
  while ((n = fread(tmp, 1, sizeof tmp, f)) > 0) buf.append(tmp, n);
  fclose(f);
  puts(pub_to_json((const unsigned char *)buf.data(), buf.size()));
  return 0;
}
#endif
