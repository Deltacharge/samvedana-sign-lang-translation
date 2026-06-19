
import React, { useRef, useEffect, useState } from 'react';
import axios from '../../axios'; // Ensure axios instance is correctly set up
import './WebcamCapture.css';

const WebCamCapture = () => {
  const videoRef = useRef(null);
  const [prediction, setPrediction] = useState(null);
  const [language, setLanguage] = useState('en'); // Default language
  const [showSidebar, setShowSidebar] = useState(true); // State to toggle sidebar

  // Capture image from the video feed
  const captureImage = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      context.drawImage(videoRef.current, 0, 0);

      return new Promise((resolve) => {
        canvas.toBlob((blob) => {
          resolve(blob);
        }, 'image/jpeg');
      });
    }
  };

  // Set up the webcam and process each frame
  useEffect(() => {
    const setupWebcam = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        videoRef.current.srcObject = stream;
        videoRef.current.play();
        setShowSidebar(false); // Hide the sidebar once the video is set up
      } catch (error) {
        console.error('Error accessing webcam:', error);
      }
    };

    setupWebcam();

    const processFrame = async () => {
      const imageBlob = await captureImage();
      if (imageBlob) {
        const formData = new FormData();
        formData.append('image', imageBlob, 'capture.jpg');

        try {
          // Send the image and selected language to the backend
          const response = await axios.post('/predict', formData, {
            headers: {
              'Content-Type': 'multipart/form-data',
            },
            params: { lang: language } // Pass the selected language
          });

          // Update state with the prediction from the backend
          const predictedText = response.data.prediction;
          setPrediction(predictedText);

        } catch (error) {
          console.error('Error sending image to backend:', error.response?.data?.error || error.message);
        }
      }
      requestAnimationFrame(processFrame); // Schedule next frame
    };

    processFrame(); // Start processing frames

    return () => {
      if (videoRef.current) {
        const stream = videoRef.current.srcObject;
        if (stream) {
          stream.getTracks().forEach(track => track.stop());
        }
      }
    };
  }, [language]); // Re-run the effect if the language changes

  // Handle language selection change
  const handleLanguageChange = (event) => {
    setLanguage(event.target.value);
  };

  // Handle playing audio of the translated text using gTTS
  const handlePlayAudio = async () => {
    if (prediction) {
      try {
        const response = await axios.post('/tts', { text: prediction, lang: language }, { responseType: 'blob' });
        const audioUrl = URL.createObjectURL(response.data);
        const audio = new Audio(audioUrl);
        audio.play();
      } catch (error) {
        console.error('Error generating audio:', error.response?.data?.error || error.message);
      }
    }
  };

  return (
    <div className="webcam-container">
      <div className={`sidebar ${showSidebar ? 'show' : 'hide'}`}>
        <p style={{ padding: '20px', fontWeight: 600, borderRadius: '8px', color: '#b0a890', fontSize: '0.9rem', textAlign: 'center' }}>
          🎥 Online Video Calls<br />Coming Soon
        </p>
      </div>

      <video ref={videoRef} width="640" height="480" autoPlay />

      <div className="controls">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', justifyContent: 'center' }}>
          <label htmlFor="language-selector">Output Language:</label>
          <select
            id="language-selector"
            value={language}
            onChange={handleLanguageChange}
            className="language-selector"
          >
            <option value="en">🌐 English</option>
            <option value="hi">हि Hindi (हिंदी)</option>
            <option value="ta">த Tamil (தமிழ்)</option>
            <option value="te">తె Telugu (తెలుగు)</option>
            <option value="bn">বা Bengali (বাংলা)</option>
            <option value="mr">म Marathi (मराठी)</option>
            <option value="gu">ગ Gujarati (ગુજરાતી)</option>
            <option value="kn">ಕ Kannada (ಕನ್ನಡ)</option>
            <option value="ml">മ Malayalam (മലയാളം)</option>
            <option value="pa">ਪ Punjabi (ਪੰਜਾਬੀ)</option>
          </select>
        </div>

        {prediction && (
          <div className="prediction-chip">
            <span className="prediction-label">Detected:</span>
            <span>{prediction}</span>
          </div>
        )}

        <button onClick={handlePlayAudio} className="play-audio-btn">
          🔊 Play Audio
        </button>
      </div>
    </div>
  );
};

export default WebCamCapture;
