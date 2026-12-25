# Sharing Parley

Choose the matching paragraph from `Parley-Invitations.txt` and attach the MP4 in the same language. Each film lasts 20 seconds. The 1080 × 1350 frame fits a portrait feed and the story works on mute. This is an illustrated dramatization of the Northstar case. The invitation opens the main menu. For a particular match, choose Online duel, create the room and send the generated invitation privately.

The films and captions point to the existing public site. Once you have a new address, change the three URLs in the text file and regenerate the films to update their QR codes.

## Optional trailer build

The game runs independently of this toolchain. The animation uses the two WebP sheets from the game and the included instrumental master. The existing QR matrix is in film/qr.txt. For another address, run the following from the project root using Node and a short HTTPS URL.

```sh
cd promo/film
npm install --no-save --package-lock=false --prefix . qrcode-terminal@0.12.0
node qr.cjs https://play.example.org/ > qr-new.txt && mv qr-new.txt qr.txt
./render.sh
```

Rendering uses Bash on Linux, g++ with C++17, libcairo.so.2, ImageMagick 7, FFmpeg with libx264 and AAC, and the Fraunces, DM Sans, Inter and Lora font families installed for fontconfig. The render script creates high-quality MP4 masters and overwrites the three corresponding videos. The included sharing versions were compressed from those masters with the settings in compress.sh. Check the QR code and type layout before distributing a new render.
