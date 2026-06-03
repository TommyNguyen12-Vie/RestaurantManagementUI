import { useEffect, useState, useContext } from "react";
import { Alert, Button, Card, Col, Row, Spinner, Form } from "react-bootstrap";
import Apis, { endpoints } from "../../configs/Apis";
import { useSearchParams, Link } from "react-router-dom";
import { MyCartContext, MyUserContext } from "../../configs/Contexts";

const Home = () => {
    const user = useContext(MyUserContext);
    const { cartDispatch } = useContext(MyCartContext);
    const [dishes, setDishes] = useState(null);
    const [q] = useSearchParams();
    const [page, setPage] = useState(1);
    
    const [sortBy, setSortBy] = useState("name");
    const [order, setOrder] = useState("asc");
    const [fromPrice, setFromPrice] = useState("");
    const [toPrice, setToPrice] = useState("");
    const [chefId, setChefId] = useState("");
    const [inputFromPrice, setInputFromPrice] = useState("");
    const [inputToPrice, setInputToPrice] = useState("");
    const [inputChefId, setInputChefId] = useState("");
    const [chefs, setChefs] = useState([]);

    useEffect(() => {
        const loadChefs = async () => {
            try {
                let res = await Apis.get(endpoints['chefs']);
                setChefs(res.data);
            } catch (ex) {
                console.error("Failed to load chefs", ex);
            }
        };
        loadChefs();
    }, []);

    useEffect(() => {
        const loadDishes = async () => {
            try {
                let url = `${endpoints['dishes']}?page=${page}`;
                
                let kw = q.get("kw");
                if (kw !== null) {
                    url = `${url}&kw=${kw}`;
                }
                
                let cateId = q.get("cateId");
                if (cateId !== null) {
                    url = `${url}&categoryId=${cateId}`;
                }

                if (sortBy) url += `&sortBy=${sortBy}`;
                if (order) url += `&order=${order}`;
                
                if (fromPrice) url += `&fromPrice=${fromPrice}`;
                if (toPrice) url += `&toPrice=${toPrice}`;
                
                if (chefId) url += `&chefId=${chefId}`;

                let res = await Apis.get(url);
                
                let stoppedIds = JSON.parse(localStorage.getItem('stoppedDishes') || '[]');
                let loadedDishes = res.data.filter(d => d.active !== false && !stoppedIds.includes(d.id));
                
                if (page === 1) {
                    setDishes(loadedDishes);
                } else {
                    setDishes(prev => {
                        const newDishes = loadedDishes.filter(nd => !prev.some(pd => pd.id === nd.id));
                        return [...prev, ...newDishes];
                    });
                }
            } catch (ex) {
                console.error(ex);
            }
        }
        
        loadDishes();
    }, [q, page, sortBy, order, fromPrice, toPrice, chefId]);

    const handleSortChange = (e) => {
        const value = e.target.value;
        if (value === "name_asc") { setSortBy("name"); setOrder("asc"); }
        if (value === "name_desc") { setSortBy("name"); setOrder("desc"); }
        if (value === "price_asc") { setSortBy("price"); setOrder("asc"); }
        if (value === "price_desc") { setSortBy("price"); setOrder("desc"); }
        setPage(1); 
    };

    const handleApplyFilter = () => {
        setFromPrice(inputFromPrice);
        setToPrice(inputToPrice);
        setChefId(inputChefId);
        setPage(1);
    };

    const addToCart = (dish) => {
        if (!user) {
            alert("Vui lòng đăng nhập để thêm vào giỏ hàng!");
            return;
        }
        cartDispatch({
            type: "ADD_TO_CART",
            payload: dish
        });
        alert(`Đã thêm ${dish.name} vào giỏ hàng!`);
    };

    if (dishes === null)
        return <div className="text-center mt-5"><Spinner animation="border" variant="info" /></div>;

    return (
        <div className="container">
            <h1 className="text-center text-info mt-4 mb-4">THỰC ĐƠN NHÀ HÀNG</h1>
            
            <Row className="mb-4">
                <Col md={9}>
                    <div className="d-flex flex-wrap gap-2 align-items-center">
                        <span className="fw-bold text-secondary">Lọc:</span>
                        <div className="d-flex align-items-center">
                            <Form.Control 
                                type="number" 
                                placeholder="Từ giá" 
                                style={{ width: '120px' }}
                                value={inputFromPrice}
                                onChange={(e) => setInputFromPrice(e.target.value)}
                            />
                            <span className="mx-1">-</span>
                            <Form.Control 
                                type="number" 
                                placeholder="Đến giá" 
                                style={{ width: '120px' }}
                                value={inputToPrice}
                                onChange={(e) => setInputToPrice(e.target.value)}
                            />
                        </div>
                        
                        <Form.Select 
                            value={inputChefId} 
                            onChange={e => setInputChefId(e.target.value)}
                            style={{ width: '250px' }}
                        >
                            <option value="">-- Lọc theo Đầu bếp --</option>
                            {chefs.map(c => (
                                <option key={c.id} value={c.id}>
                                    Đầu bếp: {c.user?.lastName} {c.user?.firstName} {c.specialization ? `- ${c.specialization}` : ''}
                                </option>
                            ))}
                        </Form.Select>

                        <Button variant="info" onClick={handleApplyFilter}>Áp dụng</Button>
                    </div>
                </Col>
                <Col md={3} className="d-flex justify-content-end">
                    <Form.Select aria-label="Sắp xếp" onChange={handleSortChange} style={{ width: '100%' }} defaultValue="name_asc">
                        <option value="name_asc">Tên món (A - Z)</option>
                        <option value="name_desc">Tên món (Z - A)</option>
                        <option value="price_asc">Giá (Thấp đến cao)</option>
                        <option value="price_desc">Giá (Cao xuống thấp)</option>
                    </Form.Select>
                </Col>
            </Row>

            {dishes.length === 0 ? (
                <Alert variant="info" className="mt-2 text-center">Không tìm thấy món ăn nào phù hợp!</Alert>
            ) : (
                <>
                    <Row>
                        {dishes.filter(d => d.active !== false).map(d => (
                            <Col xs={12} md={4} lg={3} className="mb-4" key={d.id}>
                                <Card className="h-100 shadow-sm">
                                    <Card.Img variant="top" src={d.image} alt={d.name} style={{ height: '200px', objectFit: 'cover' }} />
                                    <Card.Body className="d-flex flex-column">
                                        <Card.Title>{d.name}</Card.Title>
                                        <Card.Text className="text-danger fw-bold fs-5">
                                            {d.price ? d.price.toLocaleString("vi-VN") : 0} VNĐ
                                        </Card.Text>
                                        <Card.Text className="text-muted small">
                                            <i className="fa fa-clock-o"></i> Thời gian chuẩn bị: {d.prepareTime} phút
                                        </Card.Text>
                                        <div className="mt-auto d-flex justify-content-between">
                                            <Link to={`/dishes/${d.id}`} state={{ dish: d }} className="btn btn-outline-primary btn-sm">Xem chi tiết</Link>
                                            <Button variant="success" size="sm" onClick={() => addToCart(d)}>Thêm vào giỏ</Button>
                                        </div>
                                    </Card.Body>
                                </Card>
                            </Col>
                        ))}
                    </Row>
                    
                    <div className="text-center mt-3">
                        <Button variant="info" onClick={() => setPage(page + 1)}>Xem thêm</Button>
                    </div>
                </>
            )}
        </div>
    );
}

export default Home;