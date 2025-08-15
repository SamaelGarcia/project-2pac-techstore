using ApiTienda.Database.Entities;
using ApiTienda.Database.Entities.Common;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;

namespace ApiTienda.Database
{
    public class TiendaDbContext : IdentityDbContext<UserEntity, RoleEntity, string>
    {
        public TiendaDbContext(DbContextOptions<TiendaDbContext> options) : base(options) { }

        public DbSet<ProductEntity> Products { get; set; }
        public DbSet<ServiceEntity> Services { get; set; }
        public DbSet<CategoryEntity> Categories { get; set; }
        public DbSet<OrderEntity> Orders { get; set; }
        public DbSet<OrderDetailEntity> OrderDetails { get; set; }

        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);

            // Configurar precisión para campos decimales
            builder.Entity<ProductEntity>()
                .Property(p => p.Price)
                .HasPrecision(18, 2);

            builder.Entity<ServiceEntity>()
                .Property(s => s.Price)
                .HasPrecision(18, 2);

            // Configurar relaciones y restricciones aquí si es necesario
            builder.Entity<ProductEntity>()
                .HasOne(p => p.Category)
                .WithMany(c => c.Products)
                .HasForeignKey(p => p.CategoryId)
                .OnDelete(DeleteBehavior.Restrict); // Prevenir eliminación en cascada

            builder.Entity<ProductEntity>()
                .HasOne(p => p.Seller)
                .WithMany()
                .HasForeignKey(p => p.SellerId)
                .OnDelete(DeleteBehavior.Restrict); // Prevenir eliminación en cascada

            builder.Entity<ServiceEntity>()
                .HasOne(s => s.Category)
                .WithMany(c => c.Services)
                .HasForeignKey(s => s.CategoryId)
                .OnDelete(DeleteBehavior.Restrict); // Prevenir eliminación en cascada

            builder.Entity<ServiceEntity>()
                .HasOne(s => s.Technician)
                .WithMany()
                .HasForeignKey(s => s.TechnicianId)
                .OnDelete(DeleteBehavior.Restrict); // Prevenir eliminación en cascada

            builder.Entity<OrderDetailEntity>()
                .HasOne(od => od.Order)
                .WithMany(o => o.OrderDetails)
                .HasForeignKey(od => od.OrderId)
                .OnDelete(DeleteBehavior.Cascade);

            builder.Entity<OrderDetailEntity>()
                .HasOne(od => od.Product)
                .WithMany()
                .HasForeignKey(od => od.ProductId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Entity<OrderDetailEntity>()
                .HasOne(od => od.Service)
                .WithMany()
                .HasForeignKey(od => od.ServiceId)
                .OnDelete(DeleteBehavior.Restrict);

            // Configurar restricción CHECK para OrderDetailEntity para asegurar que ProductId o ServiceId no sean nulos simultáneamente
            builder.Entity<OrderDetailEntity>()
                .ToTable(tb => tb.HasCheckConstraint("CHK_ProductoOServicio", "ProductId IS NOT NULL OR ServiceId IS NOT NULL"));
        }

        public override int SaveChanges()
        {
            AñadirCamposAuditoria();
            return base.SaveChanges();
        }

        public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            AñadirCamposAuditoria();
            return base.SaveChangesAsync(cancellationToken);
        }

        private void AñadirCamposAuditoria()
        {
            var entradas = ChangeTracker
                .Entries()
                .Where(e => e.Entity is EntidadBase && (e.State == EntityState.Added || e.State == EntityState.Modified));

            foreach (var entradaEntidad in entradas)
            {
                ((EntidadBase)entradaEntidad.Entity).FechaActualizacion = DateTime.UtcNow;
                ((EntidadBase)entradaEntidad.Entity).ActualizadoPor = "Sistema"; // Esto debería ser reemplazado con el usuario autenticado actual

                if (entradaEntidad.State == EntityState.Added)
                {
                    ((EntidadBase)entradaEntidad.Entity).FechaCreacion = DateTime.UtcNow;
                    ((EntidadBase)entradaEntidad.Entity).CreadoPor = "Sistema"; // Esto debería ser reemplazado con el usuario autenticado actual
                }
            }
        }
    }
} 