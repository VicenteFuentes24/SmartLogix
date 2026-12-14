const cimg = q => `https://images.unsplash.com/${q}?auto=format&fit=crop&w=600&q=80`

export const categories = [
  { id: 'c1', name: 'Ropa',       slug: 'ropa',       image: cimg('photo-1489987707025-afc232f7ea0f') },
  { id: 'c2', name: 'Calzado',    slug: 'calzado',    image: cimg('photo-1542291026-7eec264c27ff') },
  { id: 'c3', name: 'Accesorios', slug: 'accesorios', image: cimg('photo-1553062407-98eeb64c6a62') },
  { id: 'c4', name: 'Tecnología', slug: 'tecnologia', image: cimg('photo-1518770660439-4636190af475') },
  { id: 'c5', name: 'Hogar',      slug: 'hogar',      image: cimg('photo-1556909114-f6e7ad7d3136') },
  { id: 'c6', name: 'Papelería',  slug: 'papeleria',  image: cimg('photo-1497366216548-37526070297c') },
]

const img = q => `https://images.unsplash.com/${q}?auto=format&fit=crop&w=800&q=80`

export const products = [
  { id: 'p1',  name: 'Polera Básica Premium',     description: 'Polera de algodón orgánico, corte regular, ideal para uso diario.',           price: 12990,  category: 'ropa',       stock: 45, minStock: 10, active: true, featured: true,  image: img('photo-1521572163474-6864f9cf17ab'), gallery: [img('photo-1521572163474-6864f9cf17ab'), img('photo-1503341504253-dff4815485f1'), img('photo-1583743814966-8936f5b7be1a')] },
  { id: 'p2',  name: 'Zapatillas Urbanas Nova',   description: 'Zapatillas livianas con suela antideslizante y diseño moderno.',              price: 49990,  category: 'calzado',    stock: 18, minStock: 5,  active: true, featured: true,  image: img('photo-1542291026-7eec264c27ff'), gallery: [img('photo-1542291026-7eec264c27ff'), img('photo-1600185365483-26d7a4cc7519'), img('photo-1606107557195-0e29a4b5b4aa')] },
  { id: 'p3',  name: 'Mochila Explorer 25L',      description: 'Mochila resistente al agua, compartimento para laptop 15".',                  price: 34990,  category: 'accesorios', stock: 22, minStock: 8,  active: true, featured: true,  image: img('photo-1553062407-98eeb64c6a62'), gallery: [img('photo-1553062407-98eeb64c6a62'), img('photo-1581605405669-fcdf81165afa')] },
  { id: 'p4',  name: 'Audífonos Inalámbricos Pro',description: 'Bluetooth 5.3, cancelación de ruido activa, batería 30h.',                   price: 59990,  category: 'tecnologia', stock: 12, minStock: 5,  active: true, featured: true,  image: img('photo-1505740420928-5e560c06d30e'), gallery: [img('photo-1505740420928-5e560c06d30e'), img('photo-1583394838336-acd977736f90')] },
  { id: 'p5',  name: 'Botella Térmica 750ml',     description: 'Acero inoxidable doble pared, mantiene temperatura 12h.',                    price: 14990,  category: 'hogar',      stock: 60, minStock: 15, active: true,                   image: img('photo-1602143407151-7111542de6e8') },
  { id: 'p6',  name: 'Cuaderno Premium A5',       description: 'Tapa dura, papel ahuesado 90g, 200 páginas punteadas.',                      price: 8990,   category: 'papeleria',  stock: 80, minStock: 20, active: true,                   image: img('photo-1531346878377-a5be20888e57') },
  { id: 'p7',  name: 'Reloj Smart Active',        description: 'Monitor de actividad, GPS y notificaciones inteligentes.',                   price: 89990,  category: 'tecnologia', stock: 7,  minStock: 5,  active: true, featured: true,  image: img('photo-1523275335684-37898b6baf30') },
  { id: 'p8',  name: 'Lentes de Sol Aviator',     description: 'Protección UV400, marco metálico ultraligero.',                              price: 19990,  category: 'accesorios', stock: 3,  minStock: 5,  active: true,                   image: img('photo-1572635196237-14b3f281503f') },
  { id: 'p9',  name: 'Cafetera Espresso',         description: '15 bares de presión, sistema rápido, espumador integrado.',                  price: 79990,  category: 'hogar',      stock: 0,  minStock: 3,  active: true,                   image: img('photo-1522992319-0365e5f11656') },
  { id: 'p10', name: 'Hoodie Oversize',           description: 'Algodón felpado, capucha amplia, calce relajado unisex.',                   price: 29990,  category: 'ropa',       stock: 30, minStock: 10, active: true,                   image: img('photo-1556821840-3a63f95609a7') },
  { id: 'p11', name: 'Teclado Mecánico RGB',      description: 'Switches azules, retroiluminación RGB, layout en español.',                  price: 54990,  category: 'tecnologia', stock: 14, minStock: 5,  active: true,                   image: img('photo-1587829741301-dc798b83add3') },
  { id: 'p12', name: 'Set de Tazas Cerámica',     description: 'Set de 4 tazas artesanales, aptas para microondas.',                        price: 17990,  category: 'hogar',      stock: 25, minStock: 8,  active: true,                   image: img('photo-1514228742587-6b1558fcca3d') },
]
