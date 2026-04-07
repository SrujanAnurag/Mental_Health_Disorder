# Dataset Acquisition Guide

This system is designed to be trained on the following research datasets. Please note that most of these require signing a research agreement.

## 1. DAIC-WOZ (Depression & Anxiety - Text/Audio)
**Source**: The Depression Analysis Integration Corpus (DAIC).
**Usage**: Used for training the **Text Model** (transcripts) and **Audio Model** (paralinguistics).
- **Download**: [SimSensei / DAIC-WOZ Website](https://dcapswoz.ict.usc.edu/)
- **Instructions**:
    1.  You must sign a sophisticated usage agreement (EULA).
    2.  Once approved, download the `train`, `dev`, and `test` splits.
    3.  Extract to `data/daic_woz/`.

## 2. RAVDESS (Speech Emotion - Audio)
**Source**: Ryerson Audio-Visual Database of Speech and Song.
**Usage**: Used for training the **Audio Model** to detect basic emotions (calm, happy, sad, angry, etc.).
- **Download**: [Zenodo / Kaggle](https://zenodo.org/record/1188976) or [Kaggle RAVDESS](https://www.kaggle.com/uwrfkaggler/ravdess-emotional-speech-audio)
- **License**: Creative Commons Attribution-NonCommercial-ShareAlike 4.0.
- **Instructions**:
    1.  Download the "Audio_Speech_Actors_01-24.zip".
    2.  Extract to `data/ravdess/`.

## 3. FER-2013 (Facial Expression - Video)
**Source**: Facial Expression Recognition 2013 Challenge.
**Usage**: Used for training the **Video Model** (CNN/ResNet) for real-time emotion detection.
- **Download**: [Kaggle FER-2013](https://www.kaggle.com/msambare/fer2013)
- **Instructions**:
    1.  Download `train.csv` (or the image folder version).
    2.  Extract to `data/fer2013/`.

## 4. AffectNet (Alternative for Video)
**Source**: A larger database of facial expressions in the wild.
**Usage**: Higher accuracy alternative to FER-2013.
- **Download**: [AffectNet Website](http://mohammadmahoor.com/affectnet/)
- **Note**: Requires a request form to be emailed to the researchers.

---

## Directory Structure
Once downloaded, organize your `data/` folder like this so `train.py` can find them:

```
C:\Users\sruja\Desktop\MHD\data\
├── daic_woz\
│   ├── train\
│   ├── dev\
│   └── test\
├── ravdess\
│   ├── Actor_01\
│   ├── Actor_02\
│   └── ...
└── fer2013\
    ├── train\
    └── test\
```
