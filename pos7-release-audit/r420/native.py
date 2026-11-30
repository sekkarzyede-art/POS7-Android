from pathlib import Path
import sys
app=Path(sys.argv[1])
java=app/'java/com/sokkarzeyedeh/pos7/MainActivity.java'
s=java.read_text()
anchor='        AndroidPrintBridge(Context context) { this.context = context; }'
assert s.count(anchor)==1 and 'pos322TrustedPage' in s and 'pos420BeginBackup' not in s
bridge=r'''
        private java.io.File pos420File;
        private java.io.FileOutputStream pos420Out;
        private String pos420Token;
        private long pos420Bytes;
        private static final long POS420_LIMIT = 160L * 1024 * 1024;
        private void pos420Reset(boolean remove) {
            try { if (pos420Out != null) pos420Out.close(); } catch (Exception ignored) {}
            if (remove && pos420File != null) pos420File.delete();
            pos420Out=null; pos420File=null; pos420Token=null; pos420Bytes=0;
        }
        @JavascriptInterface public synchronized String pos420BeginBackup(String name) {
            if (!pos322TrustedPage || name==null || !name.matches("POS7_Backup_[0-9]{10,17}[.]json")) return "";
            pos420Reset(true);
            try {
                java.io.File dir=new java.io.File(context.getCacheDir(),"backup-shares");
                if (!dir.isDirectory() && !dir.mkdirs()) return "";
                java.io.File[] old=dir.listFiles();
                if (old!=null) for (java.io.File f:old)
                    if (f.isFile() && f.getName().startsWith("POS7_Backup_") && f.lastModified()<System.currentTimeMillis()-86400000L) f.delete();
                pos420File=java.io.File.createTempFile(name.substring(0,name.length()-5)+"_",".json",dir);
                pos420Out=new java.io.FileOutputStream(pos420File);
                pos420Token=java.util.UUID.randomUUID().toString();
                return pos420Token;
            } catch (Exception e) {pos420Reset(true);return "";}
        }
        @JavascriptInterface public synchronized boolean pos420AppendBackup(String token,String chunk) {
            if (!pos322TrustedPage || pos420Token==null || !pos420Token.equals(token) || pos420Out==null || chunk==null || chunk.length()>65536) return false;
            try {
                byte[] bytes=chunk.getBytes(java.nio.charset.StandardCharsets.UTF_8);
                if (pos420Bytes+bytes.length>POS420_LIMIT) {pos420Reset(true);return false;}
                pos420Out.write(bytes);pos420Bytes+=bytes.length;return true;
            } catch (Exception e) {pos420Reset(true);return false;}
        }
        @JavascriptInterface public synchronized void pos420CancelBackup(String token) {
            if(pos420Token!=null && pos420Token.equals(token))pos420Reset(true);
        }
        @JavascriptInterface public synchronized boolean pos420FinishBackup(String token) {
            if(!pos322TrustedPage || pos420Token==null || !pos420Token.equals(token) || pos420Out==null)return false;
            try {
                pos420Out.getFD().sync();pos420Out.close();pos420Out=null;
                if(pos420Bytes<2 || pos420File.length()!=pos420Bytes){pos420Reset(true);return false;}
                final java.io.File completed=pos420File;
                final android.net.Uri uri=androidx.core.content.FileProvider.getUriForFile(context,context.getPackageName()+".saleimages",completed);
                final android.content.Intent send=new android.content.Intent(android.content.Intent.ACTION_SEND);
                send.setType("application/json");send.putExtra(android.content.Intent.EXTRA_STREAM,uri);
                send.setClipData(android.content.ClipData.newRawUri(completed.getName(),uri));
                send.addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION);
                MainActivity.this.runOnUiThread(()->{
                    for(String pkg:new String[]{"com.whatsapp","com.whatsapp.w4b"}){
                        try{MainActivity.this.startActivity(new android.content.Intent(send).setPackage(pkg));return;}
                        catch(RuntimeException ignored){}
                    }
                    try{MainActivity.this.startActivity(android.content.Intent.createChooser(send,"مشاركة النسخة الاحتياطية"));}
                    catch(RuntimeException e){android.widget.Toast.makeText(context,"تعذر فتح المشاركة؛ أعد المحاولة",android.widget.Toast.LENGTH_LONG).show();}
                });
                pos420Reset(false);return true;
            } catch(Exception e){pos420Reset(true);return false;}
        }
'''
java.write_text(s.replace(anchor,anchor+'\n'+bridge,1))
p=app/'res/xml/sale_image_paths.xml';s=p.read_text()
assert s.count('</paths>')==1 and 'backup-shares/' not in s
p.write_text(s.replace('</paths>','<cache-path name="backup_shares" path="backup-shares/"/></paths>'))
