using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using QuePlan.Ranking.Api.Middleware;

var builder = WebApplication.CreateBuilder(args);

var port = Environment.GetEnvironmentVariable("PORT") ?? "8080";
builder.WebHost.UseUrls($"http://0.0.0.0:{port}");

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
    })
    .ConfigureApiBehaviorOptions(options =>
    {
        options.InvalidModelStateResponseFactory = context =>
        {
            var mensajes = context.ModelState.Values
                .SelectMany(v => v.Errors)
                .Select(e => string.IsNullOrWhiteSpace(e.ErrorMessage) ? "JSON inválido o mal formado" : e.ErrorMessage)
                .ToArray();

            var errorResponse = new
            {
                statusCode = 400,
                error = "Bad Request",
                message = mensajes,
                path = context.HttpContext.Request.Path.Value ?? "/",
                timestamp = DateTime.UtcNow.ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
            };

            return new BadRequestObjectResult(errorResponse);
        };
    });

var app = builder.Build();

app.UseMiddleware<ApiKeyMiddleware>();
app.MapControllers();

app.Run();
