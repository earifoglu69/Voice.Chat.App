using NAudio.Wave;
using System.Speech.Synthesis;
using System.Text.Json;
using Vosk;

namespace Voice.Chat.App.Services
{
	public class SpeechRecognitionService
	{
		private readonly VoskRecognizer recognizer;
		private readonly Model model;
		private WaveInEvent waveIn;
		private bool isRecognizing;

		public event Action<string> OnTextRecognized;
		public event Action<string> OnPartialTextRecognized; // YENİ

		public SpeechRecognitionService(string modelPath = "models/vosk-model-small-en-us-0.15")
		{
			Vosk.Vosk.SetLogLevel(0);
			model = new Model(modelPath);
			recognizer = new VoskRecognizer(model, 16000.0f);
		}

		public void StartSpeechToText()
		{
			if (isRecognizing) return;

			isRecognizing = true;
			waveIn = new WaveInEvent
			{
				DeviceNumber = 0,
				WaveFormat = new WaveFormat(16000, 1)
			};

			waveIn.DataAvailable += (s, a) =>
			{
				if (recognizer.AcceptWaveform(a.Buffer, a.BytesRecorded))
				{
					var json = recognizer.Result();
					var text = ParseText(json);
					if (!string.IsNullOrWhiteSpace(text))
					{
						OnTextRecognized?.Invoke(text);
					}
				}
				else
				{
					var partialJson = recognizer.PartialResult();
					var partialText = ParsePartialText(partialJson);
					if (!string.IsNullOrWhiteSpace(partialText))
					{
						OnPartialTextRecognized?.Invoke(partialText);
					}
				}
			};

			waveIn.RecordingStopped += (s, a) =>
			{
				waveIn.Dispose();
				waveIn = null;
				isRecognizing = false;
			};

			waveIn.StartRecording();
		}

		public void StopSpeechToText()
		{
			if (waveIn != null && isRecognizing)
			{
				waveIn.StopRecording();
			}
		}

		public void TextToSpeech(string text)
		{
			using var synth = new SpeechSynthesizer();
			synth.SetOutputToDefaultAudioDevice();

			// Türkçe dilde konuşan sesleri listele
			var turkishVoice = synth.GetInstalledVoices()
				.Select(v => v.VoiceInfo)
				.FirstOrDefault(v => v.Culture.Name == "tr-TR");

			if (turkishVoice != null)
			{
				synth.SelectVoice(turkishVoice.Name);
			}
			else
			{
				// Türkçe ses bulunamazsa varsayılan sesi kullan
				Console.WriteLine("⚠️ Türkçe konuşan bir ses yüklü değil. Varsayılan ses kullanılacak.");
			}

			synth.Speak(text);
		}

		private string ParseText(string json)
		{
			try
			{
				using var doc = JsonDocument.Parse(json);
				var root = doc.RootElement;
				if (root.TryGetProperty("text", out var textElement))
				{
					return textElement.GetString();
				}
			}
			catch { }

			return string.Empty;
		}

		private string ParsePartialText(string json)
		{
			try
			{
				using var doc = JsonDocument.Parse(json);
				var root = doc.RootElement;
				if (root.TryGetProperty("partial", out var textElement))
				{
					return textElement.GetString();
				}
			}
			catch { }

			return string.Empty;
		}
	}
}
