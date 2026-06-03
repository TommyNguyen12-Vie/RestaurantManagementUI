import { useContext, useEffect, useState } from "react";
import { Badge, Button, Col, Container, Form, Nav, Navbar, NavDropdown, Row } from "react-bootstrap";
import Apis, { endpoints } from "../configs/Apis";
import { Link, useNavigate } from "react-router-dom";
import { MyCartContext, MyDispatchContext, MyUserContext } from "../configs/Contexts";

import cookies from "react-cookies";

const Header = () => {
    const [categories, setCategories] = useState([]);
    const [kw, setKw] = useState("");
    const nav = useNavigate();
    
    const user = useContext(MyUserContext);
    const dispatch = useContext(MyDispatchContext);
    const cart = useContext(MyCartContext);
    const totalQuantity = cart?.cartCounter ? Object.values(cart.cartCounter).reduce((sum, item) => sum + item.quantity, 0) : 0;

    const logout = () => {
        dispatch({
            "type": "logout"
        });
        cookies.remove("user");
        cookies.remove("token");
    }

    const loadCates = async () => {
        try {
            let res = await Apis.get(endpoints['categories']);
            setCategories(res.data);
        } catch (ex) {
            console.error(ex);
        }
    }

    useEffect(() => {
        loadCates();
    }, []);

    const search = (e) => {
        e.preventDefault();
        nav(`/?kw=${kw}`);
    }

    return (
    <Navbar expand="lg" className="bg-body-tertiary">
      <Container>
        <Navbar.Brand href="/">RestaurantManager</Navbar.Brand>
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Link to="/" className="nav-link">Trang chủ</Link>
            {user?.userRole !== "ROLE_CHEF" && (
                <>
                    <Link to="/reservation" className="nav-link">Đặt bàn</Link>
                    <Link to="/orders" className="nav-link">Lịch sử đặt món</Link>
                </>
            )}
           
            <NavDropdown title="Danh mục" id="basic-nav-dropdown">
                {categories.map(c => {
                    let url = `/?cateId=${c.id}`;
                    return <Link className="dropdown-item" key={c.id} to={url}>{c.name}</Link>;
                })}
            </NavDropdown>

            {user === null ? <>
                <Link to="/register" className="nav-link text-danger">Đăng ký</Link>
                <Link to="/login" className="nav-link text-danger">Đăng nhập</Link>
            </> : <>
                <Link to="/profile" className="nav-link text-danger">
                    <img src={user.avatar} width={40} className="rounded-circle" alt="avatar" /> Chào {user.username}!
                </Link>
                {user.userRole === "ROLE_CHEF" && (
                    <Link to="/chef" className="nav-link text-primary">
                         Quản Lí Thực Đơn
                    </Link>
                )}
                <Button variant="info" onClick={logout}>Đăng xuất</Button>
            </>}

            <Link to="/cart" className="nav-link text-success">
                Giỏ hàng <Badge bg="danger">{totalQuantity}</Badge>
            </Link>
            
          </Nav>
          <Form onSubmit={search}>
            <Row>
                <Col xs="auto">
                <Form.Control 
                        placeholder="Tìm món ăn"
                        aria-label="Tìm món ăn"
                        value={kw}
                        onChange={e => setKw(e.target.value)}
                    />
                </Col>
                <Col xs="auto">
                    <Button type="submit" variant="success">Tìm</Button>
                </Col>
            </Row>
          </Form>
        </Navbar.Collapse>
      </Container>
    </Navbar>
    );
}

export default Header;