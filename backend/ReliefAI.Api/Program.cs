using Microsoft.EntityFrameworkCore;
using ReliefAI.Api.Data;

var builder = WebApplication.CreateBuilder(args);

// Register Controllers
builder.Services.AddControllers();

// Register Database Context
builder.Services.AddDbContext<ReliefAIDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("DefaultConnection")
    )
);

// Swagger Configuration
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

var app = builder.Build();

// Database Connection Test
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider
        .GetRequiredService<ReliefAIDbContext>();

    try
    {
        await db.Database.OpenConnectionAsync();

        Console.WriteLine("DATABASE CONNECTED SUCCESSFULLY!");

        await db.Database.CloseConnectionAsync();
    }
    catch (Exception ex)
    {
        Console.WriteLine("DATABASE ERROR:");
        Console.WriteLine(ex.ToString());
    }
}

// Configure HTTP Pipeline
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.Run();