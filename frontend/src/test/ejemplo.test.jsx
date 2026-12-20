import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";

function MensajeBienvenida() {
  return <h1>Bienvenido al Sistema de Inscripciones</h1>;
}

describe("Prueba inicial del frontend", () => {
  it("debe mostrar el mensaje de bienvenida", () => {
    render(<MensajeBienvenida />);

    expect(
      screen.getByText("Bienvenido al Sistema de Inscripciones")
    ).toBeInTheDocument();
  });
});