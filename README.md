# विरण्णा नोट्स (Viranna Notes)

<p align="center">
  <img src="./public/icon-192.png" alt="Viranna Notes App Icon" width="112" height="112" />
</p>

एक सोपे, सुंदर आणि ऑफलाइन चालणारे रोजच्या नोंदी आणि चेकलिस्ट वेब ॲप — **मराठी**, **हिन्दी** आणि **English** मध्ये!  
A clean, ultra-simple, offline-first daily notes & checklist web app inspired by Google Keep, designed for effortless use in **Marathi (मराठी)**, **Hindi (हिन्दी)**, and **English**.

## प्रमुख वैशिष्ट्ये (Key Features)

- **३ भाषा + आवाज टायपिंग (3 Languages + Voice Typing)**:
  - **मराठी (`mr-IN`)**, **हिन्दी (`hi-IN`)**, आणि **English (`en-US`)** साठी वर स्पष्ट भाषा स्विचर.
  - Web Speech API मुळे लिहिण्याऐवजी थेट माईक दाबून बोला.
- **Google Keep सारखी रंगीत कार्ड्स**:
  - पिवळा, हिरवा, निळा, गुलाबी, केशरी आणि पांढरा रंग, **पिन (Pin)**, **संग्रह (Archive)**, **बदल (Edit)** आणि **Undo** सह **काढून टाका (Delete)**.
  - **टिक यादी (Checklist)** आणि **मुद्दे (Bullets)** व पर्यायी **रक्कम / प्रमाण** फील्ड.
- **एक्सेल तक्ता आणि UTF-8 सपोर्ट**:
  - एका क्लिकवर **कार्ड्स ↔ एक्सेल तक्ता** बदला.
  - **`.xlsx`** आणि UTF-8 BOM सह **`.csv`** डाउनलोड/अपलोड (मराठी व हिन्दी अक्षरे Microsoft Excel मध्ये स्वच्छ दिसतात).
- **ऑफलाइन सेव्ह + JSON बॅकअप**:
  - लॉगिनशिवाय आपोआप `LocalStorage` मध्ये जतन होते.
  - संपूर्ण JSON बॅकअप आणि रिस्टोअर सुविधा.
- **इमेज, फ्री-टेक्स्ट + ऑटो-सेव्ह आणि ड्रॉइंग नोट्स (`v1.1.0`)**:
  - गॅलरीतून फोटो जोडा व पूर्ण आकारात पहा (ऑटो कॉम्प्रेशनसह).
  - हवा तो टेक्स्ट लिहिण्यासाठी **Text Note** मोड आणि **आपोआप जतन (Auto-Save)** सुविधा.
  - रंगीत पेन, ३ ब्रश साईझ, इरेझर व Undo सह बोटाने काढता येणारे **Drawing Pad**.
- **लाईट / डार्क / सिस्टीम मोड + उत्तम फॉन्ट्स**:
  - एका क्लिकवर **Light**, **Dark** किंवा फोनच्या **System** मोडनुसार थीम बदला.
  - **Plus Jakarta Sans** + **Noto Sans Devanagari** फॉन्ट जोडीमुळे मराठी व इंग्रजी अक्षरे अधिक स्वच्छ दिसतात.
- **ॲप म्हणून डाउनलोड / इन्स्टॉल करा (PWA + Android APK)**:
  - `manifest.webmanifest`, `sw.js` आणि नवीन आकर्षक **विरण्णा नोट्स** आयकॉनसह थेट मोबाईलवर इन्स्टॉल करता येते.

## डाउनलोड व वापर (Download & Install)

### १. Android फोनसाठी थेट APK डाउनलोड करा (666 KB)
- **[विरण्णा नोट्स Android APK डाउनलोड करा (`viranna-notes.apk`)](https://github.com/tajay3451-creator/viranna-notes/releases/latest/download/viranna-notes.apk)**
- डाउनलोड झालेली फाइल उघडा → **Install** दाबा (गरज पडल्यास "Install unknown apps" परवानगी द्या).
- ॲप पूर्णपणे ऑफलाइन चालते आणि Excel / CSV / JSON बॅकअप थेट `Downloads/` फोल्डरमध्ये सेव्ह होतात.

### २. लाईव्ह वेब ॲप (Android / iPhone / कॉम्प्युटर)
- उघडा: **https://tajay3451-creator.github.io/viranna-notes/**
- वरच्या **"ॲप डाउनलोड / Install App"** बटनावर क्लिक करून फोनच्या होम स्क्रीनवर इन्स्टॉल करा.

### ३. GitHub वरून सोर्स कोड डाउनलोड (Download ZIP)
- GitHub वरील **Code → Download ZIP** वर क्लिक करून संपूर्ण प्रोजेक्ट डाउनलोड करा, किंवा:

```bash
git clone https://github.com/tajay3451-creator/viranna-notes.git
cd viranna-notes
npm install
npm run dev
```

### Android APK पुन्हा बिल्ड करण्यासाठी (Developers)
```bash
npm run build
bash scripts/build-apk.sh
```

### २. प्रोडक्शन बिल्ड (Production Build)

```bash
npm run build
npm run preview
```

### ३. GitHub Pages वर फ्री होस्ट करा (Live Installable App)
1. GitHub रिपॉझिटरीमध्ये **Settings → Pages** वर जा.
2. **Source** मध्ये **GitHub Actions** निवडा.
3. `.github/workflows/deploy.yml` आपोआप ॲप लाईव्ह करेल आणि तुमच्या फोनवर Chrome/Edge मध्ये **Install App** बटन दिसेल.

## टेक स्टॅक (Tech Stack)

- **React 19** + **TypeScript** + **Vite**
- **Tailwind CSS v4**
- **SheetJS (`xlsx`)**
- **Lucide React**
- **PWA** (`manifest.webmanifest` + Service Worker + custom app icons)
