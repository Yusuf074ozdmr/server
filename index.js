const express = require("express");
const { exec } = require("child_process");
const path = require("path");
const fs = require("fs");

const app = express();
app.use(express.json());

// static dosyalar
app.use("/downloads", express.static(path.join(__dirname, "downloads")));

app.post("/download", (req, res) => {
  const { videoId } = req.body;

  if (!videoId) {
    return res.status(400).json({ error: "videoId yok" });
  }

  const url = `https://www.youtube.com/watch?v=${videoId}`;
  const outputTemplate = "downloads/%(title)s.%(ext)s";

  const cmd = `yt-dlp -x --audio-format mp3 -o "${outputTemplate}" ${url}`;

  exec(cmd, (error, stdout) => {
    if (error) {
      return res.status(500).json({ error: "indirilemedi" });
    }

    // indirilen son mp3 dosyayı bul
    const files = fs.readdirSync("downloads").filter(f => f.endsWith(".mp3"));
    const latest = files[files.length - 1];

    res.json({
      success: true,
      fileUrl: `http://10.0.2.2:3000/downloads/${encodeURIComponent(latest)}`
    });
  });
});

app.listen(3000, "0.0.0.0", () => {
  console.log("Server çalışıyor http://0.0.0.0:3000");
});

