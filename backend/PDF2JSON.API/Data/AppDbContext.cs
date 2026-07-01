using Microsoft.EntityFrameworkCore;
using PDF2JSON.API.Models;

namespace PDF2JSON.API.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<ExtractionJob> ExtractionJobs => Set<ExtractionJob>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<ExtractionJob>(entity =>
        {
            entity.HasKey(e => e.Id);
            entity.HasIndex(e => e.JobId).IsUnique();
            entity.Property(e => e.JobId).IsRequired().HasMaxLength(64);
            entity.Property(e => e.FileName).HasMaxLength(500);
            entity.Property(e => e.PdfFilePath).HasMaxLength(1000);
        });
    }
}
