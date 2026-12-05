"""Apply only to reconstructed Tab2 app/src/main. No changes to atomic write ordering."""
from pathlib import Path
import sys
root=Path(sys.argv[1]); p=root/'java/com/sokkarzeyedeh/pos7/Pos7NativeStateStore.java'; q=p.with_name('MainActivity.java')
s=p.read_text(); j=q.read_text()
def rep(s,a,b):
 assert s.count(a)==1,(a,s.count(a)); return s.replace(a,b,1)
s=rep(s,'    private final AtomicFile disk;','''    private final AtomicFile disk;
    private long timingAttempts, timingCompleted, timingEncodeNs, timingOpenNs, timingWriteNs, timingFinishNs, timingBytes;
    synchronized String pos23WriteTiming() {
        return "{\\\"attempts\\\":" + timingAttempts + ",\\\"finishReturned\\\":" + timingCompleted
            + ",\\\"encodeNs\\\":" + timingEncodeNs + ",\\\"openNs\\\":" + timingOpenNs
            + ",\\\"writeNs\\\":" + timingWriteNs + ",\\\"finishNs\\\":" + timingFinishNs
            + ",\\\"bytesSubmitted\\\":" + timingBytes + "}";
    }''')
s=rep(s,'        byte[] bytes = raw.getBytes(StandardCharsets.UTF_8);','''        timingAttempts++;
        long started = System.nanoTime();
        byte[] bytes = raw.getBytes(StandardCharsets.UTF_8);
        timingEncodeNs += System.nanoTime() - started;''')
s=rep(s,'''            out = disk.startWrite();
            out.write(bytes);
            disk.finishWrite(out);
            return true;''','''            started = System.nanoTime();
            try { out = disk.startWrite(); } finally { timingOpenNs += System.nanoTime() - started; }
            started = System.nanoTime();
            try { out.write(bytes); } finally { timingWriteNs += System.nanoTime() - started; }
            timingBytes += bytes.length;
            started = System.nanoTime();
            try { disk.finishWrite(out); } finally { timingFinishNs += System.nanoTime() - started; }
            timingCompleted++;
            return true;''')
marker='''        @JavascriptInterface public boolean pos322WriteState(String stateJson) {
            return pos322TrustedPage && pos322NativeState != null
                && pos322NativeState.write(stateJson);
        }'''
j=rep(j,marker,marker+'''

        @JavascriptInterface public String pos23NativeWriteTiming() {
            return pos322TrustedPage && pos322NativeState != null
                ? pos322NativeState.pos23WriteTiming() : "null";
        }''')
assert 'pos7_native_state_tab2_r345' in s and 'disk.failWrite(out)' in s
p.write_text(s);q.write_text(j)
