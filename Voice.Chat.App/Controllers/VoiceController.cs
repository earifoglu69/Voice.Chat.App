using Microsoft.AspNetCore.Mvc;
using Voice.Chat.App.Services;

namespace Voice.Chat.App.Controllers
{
	[ApiController]
	[Route("api/voice")]
	public class VoiceController : ControllerBase
	{
		private readonly SpeechRecognitionService _voice;

		public VoiceController(SpeechRecognitionService voice)
		{
			_voice = voice;
		}

		[HttpPost("speak")]
		public IActionResult Speak([FromBody] string text)
		{
			_voice.TextToSpeech(text);
			return Ok();
		}

		[HttpPost("start")]
		public IActionResult StartRecognition()
		{
			_voice.OnTextRecognized += (text) =>
			{
				Console.WriteLine("Algılanan: " + text);
			};

			_voice.StartSpeechToText();
			return Ok("Tanıma başlatıldı");
		}

		[HttpPost("stop")]
		public IActionResult StopRecognition()
		{
			_voice.StopSpeechToText();
			return Ok("Tanıma durduruldu");
		}
	}

}
