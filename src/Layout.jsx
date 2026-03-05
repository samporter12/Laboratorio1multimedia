import { Outlet, useLocation, Link } from "react-router-dom";
import { Navbar, Nav, Dropdown } from "react-bootstrap";
import { AnimatePresence, motion } from "framer-motion";

function Layout() {
  const location = useLocation();

  return (
    <div className="vh-100 d-flex flex-column" style={{ backgroundColor: "black", overflow: "hidden" }}>
      <Navbar expand="lg" bg="dark" variant="dark" className="z-3">
        <div className="container-fluid">
          <Navbar.Brand as={Link} to="/">Portafolio</Navbar.Brand>
          <Navbar.Toggle aria-controls="navbarSupportedContent" />
          <Navbar.Collapse id="navbarSupportedContent">
            <Nav className="me-auto">
              <Nav.Link as={Link} to="/">Inicio</Nav.Link>

              {/* ── Prácticas 1 ── */}
              <Dropdown>
                <Dropdown.Toggle as={Nav.Link}>Prácticas 1</Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Item as={Link} to="/ejercicio2">Texturas</Dropdown.Item>
                  <Dropdown.Item as={Link} to="/ejercicio3">Plano y Figuras</Dropdown.Item>
                  <Dropdown.Item as={Link} to="/ejercicio4">Agrupación de Objetos - React</Dropdown.Item>
                  <Dropdown.Item as={Link} to="/ejercicio5">Agrupación de Objetos - Three.js</Dropdown.Item>
                  <Dropdown.Item as={Link} to="/luces">Luces</Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>

              {/* ── Laboratorio ── */}
              <Dropdown>
                <Dropdown.Toggle as={Nav.Link}>Laboratorio</Dropdown.Toggle>
                <Dropdown.Menu>
                  <Dropdown.Item as={Link} to="/lab1">Ejercicio 1 – Texturas + Luces</Dropdown.Item>
                  <Dropdown.Item as={Link} to="/lab2">Ejercicio 2 – Modelo GLB + Iluminación</Dropdown.Item>
                  <Dropdown.Item as={Link} to="/lab3">Ejercicio 3 – Map / Alpha / Emissive</Dropdown.Item>
                  <Dropdown.Item as={Link} to="/lab4">Ejercicio 4 – Grupos de Objetos</Dropdown.Item>
                  <Dropdown.Item as={Link} to="/lab5">Ejercicio 5 – HDRI Environment</Dropdown.Item>
                  <Dropdown.Item as={Link} to="/lab6">Ejercicio 6 – Living Room</Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            </Nav>
          </Navbar.Collapse>
        </div>
      </Navbar>

      {/* Contenedor principal */}
      <main className="flex-grow-1 position-relative w-100 h-100">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="h-100 w-100"
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

export default Layout;
