package com.sokkarzeyedeh.pos7;
import java.io.*;
import java.util.*;
public class ReportTransportTest {
 static void check(boolean ok) {if(!ok)throw new AssertionError();}
 static class Capture extends OutputStream {
  ByteArrayOutputStream bytes=new ByteArrayOutputStream(); List<String> events=new ArrayList<>();
  public void write(int b){throw new AssertionError();}
  public void write(byte[] b,int o,int n){events.add("write:"+n);bytes.write(b,o,n);}
  public void flush(){events.add("flush");}
 }
 public static void main(String[] args)throws Exception{
  for(int size:new int[]{2,3,257,258,259,100000}){
   byte[] data=new byte[size];new Random(42).nextBytes(data);data[0]=27;data[1]=64;
   for(int attempt=0;attempt<2;attempt++){
    Capture out=new Capture();Pos7ReportTransport.send(out,data,ms->out.events.add("pause:"+ms));
    check(Arrays.equals(data,out.bytes.toByteArray()));
    check(out.events.subList(0,4).equals(Arrays.asList("pause:700","write:2","flush","pause:300")));
    for(String e:out.events)if(e.startsWith("write:"))check(Integer.parseInt(e.substring(6))<=256);
    if(size>258)check(out.events.contains("pause:12"));
   }
  }
  Capture bad=new Capture();try{Pos7ReportTransport.send(bad,new byte[]{1,2},ms->{});throw new AssertionError();}catch(IOException expected){check(bad.events.isEmpty());}
  Capture interrupted=new Capture();try{Pos7ReportTransport.send(interrupted,new byte[]{27,64,1},ms->{throw new InterruptedException();});throw new AssertionError();}catch(InterruptedException expected){check(interrupted.bytes.size()==0);}
  final int[] calls={0};try{Pos7ReportTransport.send(new OutputStream(){public void write(int b){}public void write(byte[] b,int o,int n)throws IOException{calls[0]++;if(calls[0]==2)throw new IOException("partial transfer");}},new byte[]{27,64,1},ms->{});throw new AssertionError();}catch(IOException expected){check(calls[0]==2);}
  System.out.println("PASS: cold/warm writes, exact bytes, reset pause, paced chunks, no partial-write retry, interruption and validation.");
 }
}
