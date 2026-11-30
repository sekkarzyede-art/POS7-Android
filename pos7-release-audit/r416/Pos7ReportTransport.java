package com.sokkarzeyedeh.pos7;

import java.io.IOException;
import java.io.OutputStream;

/** Paced ESC/POS report transfer; never retries an ambiguous partial write. */
final class Pos7ReportTransport {
    interface Pause { void sleep(long ms) throws InterruptedException; }
    static void send(OutputStream output, byte[] bytes, Pause pause) throws IOException, InterruptedException {
        if (bytes == null || bytes.length < 2 || bytes[0] != 0x1b || bytes[1] != 0x40)
            throw new IOException("Invalid report initialization");
        // Allow a newly connected/sleeping printer to settle before initialization.
        pause.sleep(700);
        output.write(bytes, 0, 2);
        output.flush();
        // ESC @ must finish before the first raster command is sent.
        pause.sleep(300);
        for (int offset = 2; offset < bytes.length;) {
            int count = Math.min(256, bytes.length - offset);
            output.write(bytes, offset, count);
            output.flush();
            offset += count;
            if (offset < bytes.length) pause.sleep(12);
        }
    }
}
