import React, { useState } from "react";

export default function Institucional() {
  const [mensaje, setMensaje] = useState<string | null>(null);

  const opciones = [
    { nombre: "Archivos", icono: "bi-folder-fill", color: "primary" },
    { nombre: "Estudiantes", icono: "bi-people-fill", color: "success" },
    { nombre: "Documentos", icono: "bi-file-earmark-text-fill", color: "info" },
    { nombre: "Útiles", icono: "bi-tools", color: "warning" },
    { nombre: "Mensajes", icono: "bi-envelope-fill", color: "secondary" },
  ];

  const handleClick = (nombre: string) => {
    setMensaje(`Bienvenido a ${nombre}`);
  };

  return (
    <div
      className="container py-5"
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #eef8f2, #fdfdfd)",
      }}
    >
      <div className="text-center mb-4">
        <img src="/unesum.png" alt="UNESUM" style={{ width: "150px" }} />
        <h2 className="fw-bold text-success mt-3">
          Sistema Institucional UNESUM
        </h2>
        <p className="text-muted">Seleccione una opción para continuar</p>
      </div>

      <div className="row justify-content-center g-3">
        {opciones.map((op) => (
          <div key={op.nombre} className="col-6 col-md-3">
            <button
              onClick={() => handleClick(op.nombre)}
              className={`btn btn-outline-${op.color} w-100 py-4 rounded-4 shadow-sm`}
              style={{ fontSize: "1rem", fontWeight: 600 }}
            >
              <i className={`bi ${op.icono} fs-3 d-block mb-2`}></i>
              {op.nombre}
            </button>
          </div>
        ))}
      </div>

      {mensaje && (
        <div className="alert alert-info mt-5 text-center fw-semibold">
          {mensaje}
        </div>
      )}

      <div className="text-center mt-4">
        <button
          className="btn btn-danger px-4"
          onClick={() => (window.location.href = "/")}
        >
          <i className="bi bi-box-arrow-left me-2"></i>Salir del sistema
        </button>
      </div>
    </div>
  );
}
