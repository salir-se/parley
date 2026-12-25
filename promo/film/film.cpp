// Parley teaser, 24 fps. Build with the included render.sh script.
#include <bits/stdc++.h>
using namespace std;
using P=void*;
struct Metrics{double x,y,w,h,dx,dy;};
extern "C" {
P cairo_image_surface_create(int,int,int),cairo_create(P),cairo_image_surface_create_from_png(const char*);
unsigned char* cairo_image_surface_get_data(P);
void cairo_set_source_rgba(P,double,double,double,double),cairo_paint(P),cairo_set_source_surface(P,P,double,double),cairo_arc(P,double,double,double,double,double),cairo_move_to(P,double,double),cairo_line_to(P,double,double),cairo_stroke(P),cairo_fill(P),cairo_close_path(P),cairo_new_path(P),cairo_save(P),cairo_restore(P),cairo_scale(P,double,double),cairo_translate(P,double,double),cairo_rotate(P,double),cairo_clip(P),cairo_rectangle(P,double,double,double,double),cairo_set_line_width(P,double),cairo_select_font_face(P,const char*,int,int),cairo_set_font_size(P,double),cairo_text_extents(P,const char*,Metrics*),cairo_show_text(P,const char*),cairo_surface_flush(P),cairo_surface_write_to_png(P,const char*),cairo_pattern_add_color_stop_rgba(P,double,double,double,double,double),cairo_set_source(P,P),cairo_pattern_destroy(P);
P cairo_pattern_create_radial(double,double,double,double,double,double), cairo_pattern_create_linear(double,double,double,double);
}
P c,img[2],frame,bg;
int lang,sz;
string qr[128]; double T;
const int W=1080,H=1350,gold=0xf5c775,paper=0xfff0cc,white=0xfffaeb,ink=0x102c2e,deep=0x071c21;
double pi=M_PI;
string tr(string en,string sv,string ru){return lang==0?en:lang==1?sv:ru;}
void col(int x,double a=1){cairo_set_source_rgba(c,(x>>16)/255.,((x>>8)&255)/255.,(x&255)/255.,a);}
void stop(P p,double s,int x,double a=1){cairo_pattern_add_color_stop_rgba(p,s,(x>>16)/255.,((x>>8)&255)/255.,(x&255)/255.,a);}
void start(double x,double y,double deg=0,double sc=1){cairo_save(c);cairo_translate(c,x,y);cairo_rotate(c,deg*pi/180);cairo_scale(c,sc,sc);}
void endt(){cairo_restore(c);}
void edge(int x,double w,double a=1){col(x,a);cairo_set_line_width(c,w);cairo_stroke(c);}
void fill(int x,double a=1){col(x,a);cairo_fill(c);}
void disk(double x,double y,double r){cairo_new_path(c);cairo_arc(c,x,y,r,0,2*pi);}
void rect(double x,double y,double w,double h,double r=0){
 cairo_new_path(c);if(!r){cairo_rectangle(c,x,y,w,h);return;}
 cairo_arc(c,x+w-r,y+r,r,-pi/2,0);cairo_arc(c,x+w-r,y+h-r,r,0,pi/2);
 cairo_arc(c,x+r,y+h-r,r,pi/2,pi);cairo_arc(c,x+r,y+r,r,pi,pi*1.5);cairo_close_path(c);}
void line(double x,double y,double X,double Y,int color,double w=2,double a=1){
 cairo_move_to(c,x,y);cairo_line_to(c,X,Y);edge(color,w,a);}
void txt(string s,double x,double y,double size,int color=white,int style=0,double limit=940,double a=1){
 const char* family=style==3?"Fraunces":style==1?(lang==2?"Inter":"DM Sans"):(lang==2?"Lora":"Fraunces");
 cairo_select_font_face(c,family,style==2,1);cairo_set_font_size(c,size);
 Metrics m;cairo_text_extents(c,s.c_str(),&m);
 if(m.w>limit){cairo_set_font_size(c,size*limit/m.w);cairo_text_extents(c,s.c_str(),&m);}
 col(color,a);cairo_move_to(c,x-m.w/2-m.x,y-m.h/2-m.y);cairo_show_text(c,s.c_str());}
void sparkle(double x,double y,double r,int color,double a=1){
 start(x,y);cairo_new_path(c);for(int j=0;j<8;j++){double q=j*pi/4,b=j%2?.28*r:r;cairo_line_to(c,b*cos(q)*.8,b*sin(q));}cairo_close_path(c);fill(color,a);endt();}
void art(int side,int k,double x,double y,double w,double h,double zoom=1,double r=0){
 start(x,y);rect(-w/2,-h/2,w,h,r);cairo_clip(c);
 double scale=max(w/620.,h/411.)*zoom;cairo_scale(c,scale,scale);
 cairo_set_source_surface(c,img[side],-627*(k%2)-(k==5?272:313),-418*(k/2)-209);cairo_paint(c);endt();}
double sat(double x){return min(1.,max(0.,x));}
double ease(double t){t=sat(t);return t*t*(3-2*t);}
double out(double t){return 1-pow(1-sat(t),4);}
double pop(double t){t=sat(t)-1;return 1+2.35*t*t*t+1.35*t*t;}
void lockup(double y,double sc=1){
 start(540,y,0,sc);for(int i=-1;i<=1;i++){start(-146+i*12,-1+3*i,i*19);rect(-21,-32,42,64,5);fill(ink);rect(-21,-32,42,64,5);edge(gold,3);if(i==1)sparkle(0,0,15,gold);endt();}
 txt("Parley",43,0,83,white,3,259);endt();}
void decor(double y,double length=230){for(int i:{-1,1})line(540+i*29,y,540+i*length,y,gold,1.7,.58);sparkle(540,y,17,gold);}
void badge(string s,double x,double y,double width,int color=0x16353b){
 rect(x-width/2,y-29,width,58,14);fill(color);rect(x-width/2,y-29,width,58,14);edge(gold,2);txt(s,x,y,27,white,1,width-26);}
void backdrop(){
 bg=cairo_image_surface_create(0,W,H);c=cairo_create(bg);
 P g=cairo_pattern_create_radial(530,655,15,530,600,890);stop(g,0,0x276061);stop(g,.55,0x103c40);stop(g,1,0x05151d);cairo_set_source(c,g);cairo_paint(c);cairo_pattern_destroy(g);
 cairo_surface_flush(bg);auto pix=cairo_image_surface_get_data(bg);srand(48);
 for(int j=0;j<W*H;j++){int n=(rand()%12+rand()%12-11)/2;for(int z=0;z<3;z++)pix[j*4+z]+=n;}
}
void setting(double t){
 cairo_set_source_surface(c,bg,0,0);cairo_paint(c);
 start(540,666,t*2);
 for(int n:{425,439,497,712}){disk(0,0,n);edge(gold,1.5,.135);}
 for(int j=0;j<100;j++){start(0,0,3.6*j);line(0,439,0,j%5?449:468,gold,1.5,.18);endt();}endt();
 rect(29,29,1022,1292,45);edge(gold,1.6,.47);
 for(int j=0;j<72;j++){
 double x=38+fmod(j*517.89+15*sin(t*.8+j),1000.),y=1305-fmod(160+j*129.5+t*(14+j%14),1260.);
 if(j%9==0)sparkle(x,y,7+2*sin(t*4+j),gold,.55);else {disk(x,y,1+j%3);fill(gold,.28+.21*sin(j+t*3));}}
}
void cameo(int actor,double x,double y,double radius,double spin=0){
 start(x,y,spin,radius/210.);
 disk(0,8,224);fill(0x000909,.42); disk(0,0,220);fill(deep);disk(0,0,220);edge(gold,2.4);
 disk(0,0,209);cairo_save(c);cairo_clip(c);art(actor?0:1,5,0,0,420,420);cairo_restore(c);disk(0,0,210);edge(gold,6);
 endt();}
void rays(double x,double y,double r,double phase){
 start(x,y,phase);
 for(int j=0;j<60;j++){start(0,0,j*6);line(0,r,0,r+(j%3?28:55),gold,j%3?1.6:3,.72);endt();}endt();}
void card(int a,int k,double x,double y,double tilt,double s,string label="",string first="",string second="",bool select=false){
 int suit[]={0x09655f,0x284e8c,0x944316,0x6d4786,0x932c32};
 start(x,y,tilt,s);for(int j=1;j<=6;j++){rect(-213-2*j,-285-2*j+j*3,426+4*j,570+4*j,29+j*2);fill(0x031113,.12);}
 rect(-214,-282,428,577,29);fill(0x80552d);rect(-214,-290,428,577,29);fill(gold);
 rect(-208,-284,416,564,25);fill(paper);rect(-208,-284,416,564,25);edge(0x533719,3);
 start(0,0);rect(-201,-277,402,550,19);cairo_clip(c);art(a,k,0,-133,404,290,1.025);endt();
 rect(-201,-277,402,550,19);edge(0x7d522a,1.5);
 if(label.size()){
 badge(label,0,12,310,suit[k]);txt(first,0,104,53,ink,0,365);txt(second,0,166,53,ink,0,365);sparkle(0,233,15,0x94662a);
 }else {sparkle(0,148,63,0xb47731);disk(0,148,77);edge(0xb47731,2);}
 if(select){rect(-220,-296,440,590,34);edge(0xffdf83,6);disk(191,-267,43);fill(gold);disk(191,-267,43);edge(ink,3);line(172,-265,187,-251,ink,7);line(184,-251,211,-282,ink,7);}
 endt();}
void fan(double x,double y,double ratio,double tt){
 for(int i:{-2,2,-1,1,0}){
 double f=pop((tt-.08*(2-abs(i)))/.62),xx=i*166*f;
 int sym[]={1,0,3,2,4};card(0,sym[i+2],x+xx*ratio,y+(33*i*i+540*(1-f))*ratio,i*13*f,ratio*.82);}
}
void scene1(double t){
 lockup(132,.85);
 double r=239+9*sin(t*1.15)+8*ease(t/3);
 rays(540,517,r+19,t*5);cameo(1,540,517,r,-4+4*out(t/.6));
 badge(tr("MAYA  /  BUYER","MAYA  /  KÖPARE","МАЙЯ  /  ПОКУПАТЕЛЬ"),540,777,362);
 double a=out((t-.05)/.48),b=pop((t-.32)/.56),d=out((t-1.42)/.55);
 txt(tr("“They’re","”De är","«У них"),540,906+30*(1-a),76,white,0,900,a);
 start(540,1020+75*(1-b),0,.87+.13*b);txt(tr("20% cheaper.","20 % billigare.","на 20% дешевле."),0,0,115,gold,0,935,sat(b));endt();
 txt(tr("Can you match it?”","Kan ni matcha priset?”","Сделаете такую скидку?»"),540,1160+36*(1-d),60,white,0,920,d);decor(1254);
}
void scene2(double t){
 lockup(130,.76);txt(tr("Your move.","Ditt drag.","Ваш ход."),540,315,120,white,0,910);decor(431);
 double L=pop((t-.04)/.62),R=pop((t-.26)/.6),f=pop((t-2.27)/.6);
 card(0,3,289-600*(1-L)-95*f,818+50*f,-9-20*(1-L)-9*f,.97-.13*f,tr("OFFER","ANBUD","УСЛОВИЯ"),tr("Cut the","Sänk","Снизить"),tr("price","priset","цену"));
 card(0,0,784+600*(1-R)-137*f,813-38*f,8+20*(1-R)-11*f,.97+.145*f,tr("DISCOVERY","BEHOV","ВОПРОС"),tr("Ask a","Ställ en","Задать"),tr("question","fråga","вопрос"),f>.67);
 if(f<.95){disk(532,804,56);fill(ink);disk(532,804,55);edge(gold,3);txt(tr("or","eller","или"),532,805,39,paper,2,92);}
 if(f>.4)sparkle(861,615,36*sin(pi*sat((t-2.4)/.8)),white);
 txt(tr("Which card would you play?","Vilket kort väljer du?","Какую карту сыграете?"),540,1210,43,paper,1,915);
}
void scene3(double t){
 lockup(130,.76);
 double f=out(t/.5),g=out((t-2)/.48);
 start((f-1)*1100,0);cameo(0,208,399,123);
 txt(tr("ALEX  /  SELLER","ALEX  /  SÄLJARE","АЛЕКС  /  ПРОДАВЕЦ"),677,296,29,gold,1,568);
 txt(tr("“Do they cover","”Får ni hjälp","«А по выходным"),677,394,71,white,0,624);
 txt(tr("weekends too?”","på helgerna också?”","они помогают?»"),677,489,71,white,0,624);endt();
 decor(656,395);
 start((1-g)*1130,0);cameo(1,861,887,123);
 txt(tr("MAYA  /  BUYER","MAYA  /  KÖPARE","МАЙЯ  /  ПОКУПАТЕЛЬ"),402,776,29,gold,1,585);
 txt(tr("“Hang on…","”Vänta lite…","«Секунду…"),402,875,76,white,0,630);
 txt(tr("No, they don’t.”","Nej, det får vi inte.”","Нет, только в будни.»"),402,970,69,gold,0,620);endt();
 if(t<1.99)for(int j=0;j<3;j++){disk(496+j*44,888+8*sin(j*2.5+t*10),10);fill(gold,.7);}
 double k=pop((t-2.9)/.44);if(k>.01){start(540,1182,0,k);badge(tr("CLUE FOUND","LEDTRÅD HITTAD","ПОДСКАЗКА НАЙДЕНА"),0,0,415,0x146257);endt();}
}
void scene4(double t){
 lockup(127,.75);
 double p=pop(t/.55);start(540,531+(1-p)*615,-7*(1-p),.9+.12*p+.012*t);
 rect(-431,-278,862,556,40);fill(gold);art(0,3,0,0,846,540,1.07,33);
 rect(-412,-259,824,518,23);edge(paper,2,.8);endt();
 double k=out((t-.5)/.5),l=out((t-1.4)/.42);
 txt(tr("You keep your price.","Du behåller ditt pris.","Вы сохраняете цену."),540,929+38*(1-k),73,white,0,938,k);
 txt(tr("They get weekend support.","De får hjälp på helgen.","Им помогут и в выходные."),540,1028+35*(1-l),70,gold,0,940,l);
 double a=pop((t-2.17)/.54);if(a>.02){start(540,1180,-5,a);rect(-241,-65,482,130,16);fill(ink);rect(-241,-65,482,130,16);edge(gold,5);rect(-231,-55,462,110,10);edge(gold,2);txt(tr("DEAL!","KLART!","ПО РУКАМ!"),0,0,77,paper,0,431);endt();}
 for(int i=0;i<35;i++){double f=sat((t-2.3-i*.005)/1.44),d=370*sqrt(f)+125,x=540+cos(i*8)*d,y=1130-d*(.5+sin(i*65))+450*f*f;sparkle(x,y,13*sin(f*pi),gold);}
}
void scene5(double t){
 double f=pop(t/.65);start(540,0);start(-540,0);
 lockup(226,1.75);decor(387,309);
 txt(tr("Want to play?","Ska vi spela?","Сыграем?"),540,509,93,white,0,914);
 txt(tr("Scan to play the card game","Skanna för att spela kortspelet","Сканируйте код для игры"),540,614,36,gold,1);
 double pitch=7,dim=(sz+8)*pitch;
 start(540,828+(1-f)*200,0,.9+.1*f);
 rect(-dim/2,-dim/2,dim,dim,16);fill(0xfffdf4);
 for(int j=0;j<sz;j++)for(int i=0;i<sz;i++)if(qr[j][i]=='1'){rect((i-sz*.5)*pitch,(j-sz*.5)*pitch,pitch+.3,pitch+.3);fill(0x071a20);}
 endt();endt();endt();fan(540,1271,1.08,t);
}
int main(int argc,char** argv){
 lang=atoi(argv[1]);ifstream q("qr.txt");q>>sz;for(int j=0;j<sz;j++)q>>qr[j];
 img[0]=cairo_image_surface_create_from_png("atlas.png");img[1]=cairo_image_surface_create_from_png("buyer.png");
 backdrop();frame=cairo_image_surface_create(0,W,H);c=cairo_create(frame);
 for(int i=0;i<480;i++){
  if(argc>2&&i!=66&&i!=135&&i!=225&&i!=280&&i!=361&&i!=444)continue;
  T=i/24.;int part=i/96;double t=T-4*part;
  setting(T);
  start(540,675,0,part==4?1:1+.018*t/4);cairo_translate(c,-540,-675);
  void(*sc[])(double)={scene1,scene2,scene3,scene4,scene5};sc[part](t);endt();
  if(i>=91&&i<392){double x=(i+5)%96;if(x<11){start(-550+x*220,675,-19);rect(-795,-1220,1590,2440);fill(gold);rect(-760,-1220,1520,2440);fill(0x0c282d);rect(-720,-1220,1440,2440);edge(gold,3);sparkle(0,0,107,paper);endt();}}
  cairo_surface_flush(frame);
  if(argc>2)cairo_surface_write_to_png(frame,("s"+to_string(lang)+"_"+to_string(i+1000)+".png").c_str());
  else fwrite(cairo_image_surface_get_data(frame),1,4*W*H,stdout);
 }
}
