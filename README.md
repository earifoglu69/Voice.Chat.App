# Real-Time Voice Assistant with Blazor and Vosk

This project is a real-time voice assistant web application built using **Blazor Server**, **Vosk speech recognition**, and **.NET**. It captures live speech from the microphone, converts it to text, sends the text to an AI API for processing, and reads back the response using text-to-speech.

---

## Features

- **Real-time speech-to-text** recognition using Vosk and NAudio.
- **Partial and final transcript display** on the UI.
- **AI-powered text response** (via external API).
- **Text-to-Speech playback** with Turkish voice support.
- Simple and interactive **Blazor Server UI**.

---

## Technologies Used

- [.NET 7](https://dotnet.microsoft.com/en-us/)
- [Blazor Server](https://learn.microsoft.com/en-us/aspnet/core/blazor/)
- [Vosk](https://alphacephei.com/vosk/)
- [NAudio](https://github.com/naudio/NAudio)
- [System.Speech.Synthesis](https://learn.microsoft.com/en-us/dotnet/api/system.speech.synthesis.speechsynthesizer)

---

## Getting Started

### Prerequisites

- [.NET 7 SDK](https://dotnet.microsoft.com/en-us/download/dotnet/7.0)
- Visual Studio 2022 or VS Code
- Windows OS (for System.Speech.Synthesis support)
- Microphone device
- Vosk model files (download and place inside `/models` folder)

### Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/yourusername/voice-assistant-app.git
   cd voice-assistant-app```
   
2. Download a Vosk model (for example, small English model) and place it inside the models folder.

dotnet restore

3.Restore dependencies:

dotnet restore

4. Build and run the app:

dotnet run

5. Open your browser and navigate to https://localhost:5001.

### Usage

- **Click Start to begin speech recognition.

- **Speak into your microphone; partial and final recognized text will appear.

- **Click Stop to end recognition and send the transcript to the AI API.

- **Wait for the AI response to appear, then click Speak to hear it.

- **Use Clear to reset the interface.

###Project Structure

- **Controllers/VoiceController.cs: API endpoints for starting/stopping recognition and text-to-speech.

- **Services/SpeechRecognitionService.cs: Handles audio capture, speech recognition, and TTS.

- **Pages/Index.razor: Main Blazor UI page with buttons and live text display.

- **Program.cs: ASP.NET Core setup with dependency injection and routing.