using Microsoft.AspNetCore.Mvc;
using Voice.Chat.App.Components;
using Voice.Chat.App.Controllers;
using Voice.Chat.App.Services;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddRazorComponents()
    .AddInteractiveServerComponents();
builder.Services.AddScoped<SpeechRecognitionService>();

// Session için gerekli servisler
builder.Services.AddDistributedMemoryCache();
builder.Services.AddSession(options =>
{
	options.IdleTimeout = TimeSpan.FromMinutes(20); // Oturum süresi
	options.Cookie.HttpOnly = true;
	options.Cookie.IsEssential = true;
});

builder.Services.AddHttpClient("Default", client =>
{
	client.BaseAddress = new Uri("https://localhost:7251"); // Gerekirse
});
builder.Services.AddScoped(sp => sp.GetRequiredService<IHttpClientFactory>().CreateClient("Default"));

builder.Services.AddControllers(); // olmalý
var app = builder.Build();


// Configure the HTTP request pipeline.
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Error", createScopeForErrors: true);
    // The default HSTS value is 30 days. You may want to change this for production scenarios, see https://aka.ms/aspnetcore-hsts.
    app.UseHsts();
}
app.UseSession(); // Session middleware'i eklenmeli
app.UseHttpsRedirection();

app.UseStaticFiles();
app.UseAntiforgery();

app.MapRazorComponents<App>()
    .AddInteractiveServerRenderMode();

app.MapControllers();
//app.MapPost("/api/voice/start", (HttpContext context, [FromServices] SpeechRecognitionService service) =>
//{
//	return SpeechRecognitionApi.StartRecognition(service, context);
//});

//app.MapPost("/api/voice/stop", (HttpContext context) =>
//{
//	return SpeechRecognitionApi.StopRecognition(context);
//});

//app.MapGet("/api/voice/status", (HttpContext context) =>
//{
//	return SpeechRecognitionApi.GetStatus(context);
//});
app.Run();
