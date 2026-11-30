using Microsoft.EntityFrameworkCore;
using ReliefAI.Api.Data;
using Microsoft.AspNetCore.Identity;
using ReliefAI.Api.Models;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Security.Claims;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddProblemDetails();

builder.Services.AddScoped<IPasswordHasher<User>, PasswordHasher<User>>();
var jwtKey = builder.Configuration["Jwt:SecretKey"]
    ?? throw new InvalidOperationException("JWT SecretKey is not configured.");

if (Encoding.UTF8.GetByteCount(jwtKey) < 32)
{
    throw new InvalidOperationException(
        "JWT SecretKey must be at least 32 bytes long."
    );
}
var jwtIssuer = builder.Configuration["Jwt:Issuer"];
var jwtAudience = builder.Configuration["Jwt:Audience"];

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,

        ValidIssuer = jwtIssuer,
        ValidAudience = jwtAudience,

        IssuerSigningKey = new SymmetricSecurityKey(
            Encoding.UTF8.GetBytes(jwtKey)),

        ClockSkew = TimeSpan.FromMinutes(1)
    };

    options.Events = new JwtBearerEvents
    {
        OnTokenValidated = async context =>
        {
            var userIdClaim = context.Principal?
                .FindFirst(ClaimTypes.NameIdentifier)?.Value;

            var tokenRole = context.Principal?
                .FindFirst(ClaimTypes.Role)?.Value;

            if (!int.TryParse(userIdClaim, out int userId) ||
                string.IsNullOrWhiteSpace(tokenRole))
            {
                context.Fail("Invalid token claims.");
                return;
            }

            var dbContext = context.HttpContext.RequestServices
                .GetRequiredService<ReliefAIDbContext>();

            var currentRole = await dbContext.Users
                .AsNoTracking()
                .Where(u => u.UserId == userId)
                .Select(u => u.Role.RoleName)
                .FirstOrDefaultAsync(
                    context.HttpContext.RequestAborted);

            if (currentRole == null)
            {
                context.Fail("User no longer exists.");
                return;
            }

            if (!string.Equals(
                currentRole,
                tokenRole,
                StringComparison.Ordinal))
            {
                context.Fail("User role has changed. Please log in again.");
            }
        }
    };
});
builder.Services.AddOpenApi();

// Database Connection
builder.Services.AddDbContext<ReliefAIDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString("DefaultConnection")
    )
);

builder.Services.AddScoped<ReliefAI.Api.Services.AIRecommendationService>();

var app = builder.Build();
app.UseExceptionHandler();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.Run();
