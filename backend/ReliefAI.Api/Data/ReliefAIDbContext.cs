using Microsoft.EntityFrameworkCore;
using ReliefAI.Api.Models;

namespace ReliefAI.Api.Data
{
    public class ReliefAIDbContext : DbContext
    {
        public ReliefAIDbContext(DbContextOptions<ReliefAIDbContext> options)
            : base(options)
        {
        }

        public DbSet<Resource> Resources { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Resource>()
                .Property(r => r.Quantity)
                .HasDefaultValue(0);
        }
    }
}