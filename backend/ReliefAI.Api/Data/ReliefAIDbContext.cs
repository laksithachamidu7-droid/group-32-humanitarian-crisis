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

        public DbSet<Shelter> Shelters { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Resource>()
                .Property(r => r.Quantity)
                .HasDefaultValue(0);

            modelBuilder.Entity<Shelter>(entity =>
            {
                entity.ToTable("Shelters");

                entity.HasKey(s => s.ShelterId);

                entity.Property(s => s.ShelterName)
                    .IsRequired()
                    .HasMaxLength(150);

                entity.Property(s => s.Location)
                    .IsRequired()
                    .HasMaxLength(200);

                entity.Property(s => s.Latitude)
                    .HasPrecision(10, 7);

                entity.Property(s => s.Longitude)
                    .HasPrecision(10, 7);

                entity.Property(s => s.CurrentOccupancy)
                    .HasDefaultValue(0);
            });
        }
    }
}