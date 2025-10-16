namespace Voice.Chat.App.Response
{
	public class ApiResponse<T>
	{
		/// <summary>
		/// Indicates if the request was successful
		/// </summary>
		public bool Success { get; set; }

		/// <summary>
		/// HTTP status code
		/// </summary>
		public int StatusCode { get; set; }

		/// <summary>
		/// Response message
		/// </summary>
		public string Message { get; set; } = string.Empty;

		/// <summary>
		/// The actual data payload
		/// </summary>
		public T? Data { get; set; }

		/// <summary>
		/// List of validation errors or other error details
		/// </summary>
		public List<string> Errors { get; set; } = new();

		/// <summary>
		/// Timestamp when the response was generated
		/// </summary>
		public DateTime Timestamp { get; set; } = DateTime.UtcNow;

		/// <summary>
		/// Request correlation ID for tracking
		/// </summary>
		public string? CorrelationId { get; set; }

		/// <summary>
		/// Creates a successful response with data
		/// </summary>
		public static ApiResponse<T> CreateSuccess(T data, string message = "Success", int statusCode = 200)
		{
			return new ApiResponse<T>
			{
				Success = true,
				StatusCode = statusCode,
				Message = message,
				Data = data
			};
		}

		/// <summary>
		/// Creates a successful response without data
		/// </summary>
		public static ApiResponse<T> CreateSuccess(string message = "Success", int statusCode = 200)
		{
			return new ApiResponse<T>
			{
				Success = true,
				StatusCode = statusCode,
				Message = message
			};
		}

		/// <summary>
		/// Creates an error response
		/// </summary>
		public static ApiResponse<T> CreateError(string message, int statusCode = 400, List<string>? errors = null)
		{
			return new ApiResponse<T>
			{
				Success = false,
				StatusCode = statusCode,
				Message = message,
				Errors = errors ?? new List<string>()
			};
		}

		/// <summary>
		/// Creates an error response with a single error
		/// </summary>
		public static ApiResponse<T> CreateError(string message, string error, int statusCode = 400)
		{
			return new ApiResponse<T>
			{
				Success = false,
				StatusCode = statusCode,
				Message = message,
				Errors = new List<string> { error }
			};
		}
	}
}
