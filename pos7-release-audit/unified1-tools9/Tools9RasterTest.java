package com.sokkarzeyedeh.pos7;
import java.io.*;
import java.util.*;
public class Tools9RasterTest {
 static void check(boolean b){if(!b)throw new AssertionError();}
 static byte[] job(boolean modern,int width,int height,int copies)throws Exception{
  ByteArrayOutputStream o=new ByteArrayOutputStream();Random r=new Random(17);
  for(int c=0;c<copies;c++){
   o.write(new byte[]{27,64});
   for(int y=0;y<height;y+=24){int rows=Math.min(24,height-y),bw=(width+7)/8;byte[] d=new byte[bw*rows];r.nextBytes(d);
    if(modern){int n=10+d.length;o.write(new byte[]{29,40,76,(byte)n,(byte)(n>>8),48,112,48,1,1,49,(byte)width,(byte)(width>>8),(byte)rows,0});o.write(d);o.write(new byte[]{29,40,76,2,0,48,50});}
    else{o.write(new byte[]{29,118,48,0,(byte)bw,0,(byte)rows,0});o.write(d);}
   }o.write(new byte[]{27,100,3,29,86,0});
  }return o.toByteArray();
 }
 static class Sink extends OutputStream{ByteArrayOutputStream data=new ByteArrayOutputStream();int writes=0,failAt=-1;public void write(int n){throw new AssertionError();}public void write(byte[] b,int off,int n)throws IOException{if(++writes==failAt)throw new IOException("partial");check(n<=128);data.write(b,off,n);}}
 public static void main(String[] args)throws Exception{
  int cases=0;
  for(boolean modern:new boolean[]{false,true})for(int w:new int[]{384,576})for(int h:new int[]{1,24,25,1200})for(int c:new int[]{1,3}){
   byte[] bytes=job(modern,w,h,c);Sink sink=new Sink();List<Long> delays=new ArrayList<>();Pos7RasterTransport.send(sink,bytes,delays::add);
   check(Arrays.equals(bytes,sink.data.toByteArray()));check(delays.get(0)==1200&&delays.get(1)==450);check(delays.contains(35L));check(!delays.contains(18L)&&!delays.contains(65L));check(delays.contains(500L));if(modern)check(delays.contains(60L));
   Sink invalid=new Sink();try{Pos7RasterTransport.send(invalid,Arrays.copyOf(bytes,bytes.length-1),n->{});throw new AssertionError();}catch(IOException e){check(invalid.writes==0);}
   cases++;
  }
  for(boolean modern:new boolean[]{false,true}){
   List<Long> d=new ArrayList<>();Pos7RasterTransport.send(new Sink(),job(modern,384,1200,1),d::add);
   long now=0,old=0;for(long x:d){now+=x;old+=x==10?18:x==35?65:x;}check(now<old*0.8);
   System.out.println("Transport programmed sleep only ("+(modern?"GS(L":"GS v0")+"): "+old+"ms -> "+now+"ms; not physical printer time");
  }
  Sink fail=new Sink();fail.failAt=3;try{Pos7RasterTransport.send(fail,job(false,576,25,1),n->{});throw new AssertionError();}catch(IOException e){check(fail.writes==3);}
  Sink cancelled=new Sink();try{Pos7RasterTransport.send(cancelled,job(false,384,24,1),n->{throw new InterruptedException();});throw new AssertionError();}catch(InterruptedException e){check(cancelled.writes==0);}
  System.out.println("PASS "+cases+" raster streams exact bytes and malformed rejection, 128-byte bound, wake/reset retained, no partial retry.");
 }
}
