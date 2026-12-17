/* Uso la fecha ISO para ordenar los cursos sin depender del idioma del navegador.
   Cada identificador coincide con los dos archivos originales. */
const certificados = [
    {
        id: "cisco-cybersecurity",
        nombre: "Introduction to Cybersecurity",
        entidad: "Cisco Networking Academy",
        fecha: "2026-12-15",
        categorias: ["Ciberseguridad"]
    },
    {
        id: "oracle-java-programming",
        nombre: "Java Programming – English",
        entidad: "Oracle Academy",
        fecha: "2026-05-14",
        categorias: ["Programación"]
    },
    {
        id: "oracle-ai-machine-learning-java",
        nombre: "Artificial Intelligence with Machine Learning in Java",
        entidad: "Oracle Academy",
        fecha: "2024-05-23",
        categorias: ["Programación", "Inteligencia Artificial"]
    },
    {
        id: "oracle-database-design",
        nombre: "Database Design",
        entidad: "Oracle Academy",
        fecha: "2023-10-29",
        categorias: ["Bases de datos"]
    },
    {
        id: "platzi-data-science-ia",
        nombre: "Cómo y por qué aprender Data Science e Inteligencia Artificial",
        entidad: "Platzi",
        fecha: "2023-05-22",
        horas: 14,
        categorias: ["Ciencia de datos", "Inteligencia Artificial"]
    },
    {
        id: "cisco-data-science",
        nombre: "Introduction to Data Science",
        entidad: "Cisco Networking Academy",
        fecha: "2023-05-11",
        categorias: ["Ciencia de datos"]
    },
    {
        id: "oracle-java-fundamentals",
        nombre: "Java Fundamentals",
        entidad: "Oracle Academy",
        fecha: "2023-05-05",
        categorias: ["Programación"]
    }
].sort((a, b) => b.fecha.localeCompare(a.fecha));
