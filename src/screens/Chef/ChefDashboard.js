import { useContext, useEffect, useRef, useState } from "react";
import { Alert, Button, Card, Col, Container, Form, Row, Table, Tabs, Tab, Modal } from "react-bootstrap";
import { Line, Bar } from "react-chartjs-2";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import { Navigate } from "react-router-dom";
import Apis, { authApis, endpoints } from "../../configs/Apis";
import { MyUserContext } from "../../configs/Contexts";
import MySpinner from "../../components/MySpinner";

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend
);

const ChefDashboard = () => {
    const user = useContext(MyUserContext);
    const [isApproved, setIsApproved] = useState(false);
    const [loadingAuth, setLoadingAuth] = useState(true);
    const [categories, setCategories] = useState([]);
    const [myDishes, setMyDishes] = useState([]);
    const [ingredients, setIngredients] = useState([]);
    const [selectedIngredients, setSelectedIngredients] = useState([]);
    const [kw, setKw] = useState("");
    const [page, setPage] = useState(1);


    const [showAddIngredientModal, setShowAddIngredientModal] = useState(false);
    const [newIngredient, setNewIngredient] = useState({ name: "", unit: "" });
    const [loadingAddIngredient, setLoadingAddIngredient] = useState(false);
    const [ingredientQuantities, setIngredientQuantities] = useState({});


    const [showSetIngredientsModal, setShowSetIngredientsModal] = useState(false);
    const [ingredientSearchKw, setIngredientSearchKw] = useState("");
    const [selectedDishForIngredients, setSelectedDishForIngredients] = useState(null);
    const [loadingSetIngredients, setLoadingSetIngredients] = useState(false);


    const [statType, setStatType] = useState("REVENUE");
    const [statTime, setStatTime] = useState("WEEK");
    const [statYear, setStatYear] = useState(new Date().getFullYear());
    const [statData, setStatData] = useState(null);
    const [loadingStats, setLoadingStats] = useState(false);


    const [editingDishId, setEditingDishId] = useState(null);
    const [dish, setDish] = useState({
        "name": "",
        "description": "",
        "price": "",
        "prepareTime": "",
        "categoryId": ""
    });
    const image = useRef();
    const [loadingSubmit, setLoadingSubmit] = useState(false);
    const [msg, setMsg] = useState("");

    const loadIngredients = async () => {
        try {
            let resIngs = await authApis().get(endpoints['ingredients']);
            setIngredients(resIngs.data);
        } catch (ex) {
            console.error("Failed to load ingredients", ex);
        }
    };

    useEffect(() => {
        const checkApprovalAndLoadData = async () => {
            if (user !== null && user.userRole === "ROLE_CHEF") {
                try {

                    let resChef = await Apis.get(endpoints['chef-details'](user.id));
                    setIsApproved(resChef.data.approved);

                    if (resChef.data.approved) {

                        let resCates = await Apis.get(endpoints['categories']);
                        setCategories(resCates.data);
                        if (resCates.data.length > 0) {
                            setDish(current => ({ ...current, categoryId: resCates.data[0].id }));
                        }


                        await loadIngredients();


                        try {
                            let resDishes = await Apis.get(`${endpoints['dishes']}?chefId=${user.id}&page=${page}`);
                            let stoppedIds = JSON.parse(localStorage.getItem('stoppedDishes') || '[]');
                            
                            let loadedDishes = resDishes.data.map(d => {
                                if (stoppedIds.includes(d.id)) {
                                    return { ...d, active: false };
                                }
                                return d;
                            });
                
                            if (page === 1) {
                                setMyDishes(loadedDishes);
                            } else {
                                setMyDishes(current => [...current, ...loadedDishes]);
                            }
                        } catch (ex) {
                            console.error(ex);
                        }
                    }
                } catch (ex) {
                    console.error(ex);
                } finally {
                    setLoadingAuth(false);
                }
            } else {
                setLoadingAuth(false);
            }
        }
        checkApprovalAndLoadData();
    }, [user, page]);

    if (user === null || user.userRole !== "ROLE_CHEF") {
        return <Navigate to="/" />
    }

    if (loadingAuth) {
        return <MySpinner />
    }

    const change = (e, field) => {
        setDish(current => ({ ...current, [field]: e.target.value }));
    }

    const handleIngredientChange = (e, id) => {
        if (e.target.checked) {
            setSelectedIngredients([...selectedIngredients, id]);
            setIngredientQuantities({ ...ingredientQuantities, [id]: 1 });
        } else {
            setSelectedIngredients(selectedIngredients.filter(ingId => ingId !== id));
            const newQuantities = { ...ingredientQuantities };
            delete newQuantities[id];
            setIngredientQuantities(newQuantities);
        }
    }

    const handleQuantityChange = (val, id) => {
        setIngredientQuantities({ ...ingredientQuantities, [id]: val });
    }

    const submitNewIngredient = async () => {
        if (!newIngredient.name || !newIngredient.unit) {
            alert("Vui lòng nhập đầy đủ Tên và Đơn vị tính!");
            return;
        }
        setLoadingAddIngredient(true);
        try {
            let res = await authApis().post(endpoints['ingredients'], newIngredient);
            if (res.status === 201 || res.status === 200) {
                alert("Đã thêm nguyên liệu thành công!");
                setNewIngredient({ name: "", unit: "" });
                setShowAddIngredientModal(false);
                await loadIngredients();
            }
        } catch (ex) {
            console.error(ex);
            alert("Thêm nguyên liệu thất bại!");
        } finally {
            setLoadingAddIngredient(false);
        }
    };

    const submitSetIngredients = async () => {
        if (!selectedDishForIngredients) return;
        setLoadingSetIngredients(true);
        try {
            let payload = selectedIngredients.map(id => ({
                ingredientId: id,
                quantity: parseInt(ingredientQuantities[id] || 1)
            }));
            let res = await authApis().post(endpoints['dish-ingredients'](selectedDishForIngredients.id), payload);
            if (res.status === 200) {
                alert("Đã cập nhật nguyên liệu cho món ăn thành công!");
                setShowSetIngredientsModal(false);
            }
        } catch (ex) {
            console.error(ex);
            alert("Có lỗi xảy ra khi cập nhật nguyên liệu!");
        } finally {
            setLoadingSetIngredients(false);
        }
    };

    const startEdit = (d) => {
        setEditingDishId(d.id);
        setDish({
            "name": d.name,
            "description": d.description,
            "price": d.price,
            "prepareTime": d.prepareTime,
            "categoryId": d.categoryId?.id || (categories.length > 0 ? categories[0].id : "")
        });

        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const cancelEdit = () => {
        setEditingDishId(null);
        setDish({
            "name": "",
            "description": "",
            "price": "",
            "prepareTime": "",
            "categoryId": categories[0]?.id || ""
        });
        if (image.current) image.current.value = "";
        setMsg("");
    };

    const openSetIngredients = async (dish) => {
        setSelectedDishForIngredients(dish);
        setSelectedIngredients([]);
        setIngredientQuantities({});
        setShowSetIngredientsModal(true);

        try {
            let res = await authApis().get(endpoints['dish-details-get'](dish.id));
            let selectedIds = [];
            let quantities = {};
            res.data.forEach(detail => {
                let ingId = detail.ingredientId.id;
                selectedIds.push(ingId);
                quantities[ingId] = detail.quantity;
            });
            setSelectedIngredients(selectedIds);
            setIngredientQuantities(quantities);
        } catch (ex) {
            console.error("Failed to load dish details", ex);
        }
    };

    const addDish = async (e) => {
        e.preventDefault();
        setLoadingSubmit(true);
        setMsg("");

        let form = new FormData();
        for (let key in dish) {
            if (key === 'price') {
                form.append(key, dish[key].toString().replace(/[.,]/g, ''));
            } else {
                form.append(key, dish[key]);
            }
        }

        if (image.current.files.length > 0) {
            form.append("file", image.current.files[0]);
        } else if (!editingDishId) {
            setMsg("Vui lòng chọn hình ảnh cho món ăn!");
            setLoadingSubmit(false);
            return;
        }

        try {
            let res;
            if (editingDishId) {
                res = await authApis().patch(endpoints['dish-details'](editingDishId), form);
            } else {
                res = await authApis().post(endpoints['secure-dishes'], form);
            }

            if (res.status === 201 || res.status === 200) {
                setMsg(editingDishId ? "Cập nhật món ăn thành công!" : "Thêm món ăn thành công!");
                setPage(1); 
                let resDishes = await Apis.get(`${endpoints['dishes']}?chefId=${user.id}&page=1`);
                setMyDishes(resDishes.data);

                cancelEdit();
            }
        } catch (ex) {
            console.error(ex);
            setMsg("Có lỗi xảy ra khi lưu món ăn!");
        } finally {
            setLoadingSubmit(false);
        }
    }

    const deleteDish = async (dishId) => {
        if (window.confirm("Hành động này sẽ ẩn món ăn khỏi thực đơn (Ngừng kinh doanh). Bạn có chắc chắn muốn tiếp tục?")) {
            try {
                
                let stoppedIds = JSON.parse(localStorage.getItem('stoppedDishes') || '[]');
                if (!stoppedIds.includes(dishId)) {
                    stoppedIds.push(dishId);
                    localStorage.setItem('stoppedDishes', JSON.stringify(stoppedIds));
                }
                
                setMyDishes(myDishes.map(d => d.id === dishId ? { ...d, active: false } : d));
                alert("Đã ngừng kinh doanh món ăn này!");
            } catch (ex) {
                console.error(ex);
                alert("Có lỗi xảy ra, không thể thực hiện!");
            }
        }
    }

    const fetchStats = async () => {
        setLoadingStats(true);
        try {
            let endpoint = statType === "REVENUE" ? endpoints['stats-revenue'] : endpoints['stats-count'];
            let res = await authApis().get(`${endpoint}?time=${statTime}&year=${statYear}`);
            
            let processedData = res.data.map(s => {
                let timeValue = s.time !== undefined ? s.time : (s[0] !== undefined ? s[0] : "");
                
                // Fix Week 0 from MySQL: MySQL WEEK() returns 0 for early January. Map it to 1.
                if (statTime === "WEEK" && timeValue === 0) {
                    timeValue = 1;
                }

                if (Array.isArray(s)) {
                    return {
                        time: timeValue,
                        dishId: s[1],
                        dishName: s[2],
                        revenue: statType === "REVENUE" ? s[3] : undefined,
                        quantity: statType === "COUNT" ? s[3] : undefined
                    };
                }
                
                return {
                    ...s,
                    time: timeValue
                };
            });
            
            setStatData(processedData);
        } catch (ex) {
            console.error(ex);
            alert("Không lấy được dữ liệu thống kê, vui lòng kiểm tra lại cấu hình đường dẫn API (/stats) trong Apis.js");
        } finally {
            setLoadingStats(false);
        }
    }

    const processTimeChartData = () => {
        if (!statData || statData.length === 0) return null;

        let aggregatedData = {};

        statData.forEach(item => {
            let timeKey = item.time || item.period;
            let val = statType === "REVENUE" ? item.revenue : item.quantity;

            if (aggregatedData[timeKey]) {
                aggregatedData[timeKey] += val;
            } else {
                aggregatedData[timeKey] = val;
            }
        });

        let labels = Object.keys(aggregatedData);
        let dataValues = Object.values(aggregatedData);

        return {
            labels,
            datasets: [
                {
                    label: statType === "REVENUE" ? 'Tổng Doanh thu (VNĐ)' : 'Số lượng bán (Phần)',
                    data: dataValues,
                    borderColor: 'rgb(75, 192, 192)',
                    backgroundColor: 'rgba(75, 192, 192, 0.5)',
                    tension: 0.3
                }
            ]
        };
    };



    return (
        <Container className="mt-4 position-relative mb-5">
            <h2 className="text-info mb-4">Khu vực Đầu Bếp (Chef Dashboard)</h2>

            { }
            {!isApproved && (
                <div
                    className="position-absolute w-100 h-100 d-flex justify-content-center align-items-center"
                    style={{
                        top: 0, left: 0, zIndex: 10,
                        backgroundColor: 'rgba(255, 255, 255, 0.7)',
                        backdropFilter: 'blur(5px)'
                    }}
                >
                    <Alert variant="warning" className="text-center shadow-lg p-5">
                        <Alert.Heading>Tài khoản chờ phê duyệt!</Alert.Heading>
                        <p>
                            Tài khoản Đầu bếp của bạn hiện đang chờ Quản trị viên (Admin) xét duyệt.
                        </p>
                        <hr />
                        <p className="mb-0">
                            Bạn sẽ có thể thêm mới và quản lý món ăn sau khi được cấp quyền. Vui lòng quay lại sau!
                        </p>
                    </Alert>
                </div>
            )}

            { }
            <div style={{ filter: !isApproved ? 'blur(4px)' : 'none', pointerEvents: !isApproved ? 'none' : 'auto' }}>
                <Tabs
                    defaultActiveKey="menu"
                    id="chef-dashboard-tabs"
                    className="mb-4"
                >
                    <Tab eventKey="menu" title="Quản lý Thực Đơn">
                        <Row>
                            <Col md={5}>
                                <Card className="shadow-sm">
                                    <Card.Header className={editingDishId ? "bg-warning text-dark" : "bg-info text-white"}>
                                        {editingDishId ? "Cập Nhật Món Ăn" : "Thêm Món Ăn Mới"}
                                    </Card.Header>
                                    <Card.Body>
                                        {msg && <Alert variant={msg.includes("thành công") ? "success" : "danger"}>{msg}</Alert>}
                                        <Form onSubmit={addDish}>
                                            <Form.Group className="mb-3">
                                                <Form.Label>Tên món ăn</Form.Label>
                                                <Form.Control value={dish.name} onChange={e => change(e, "name")} required />
                                            </Form.Group>

                                            <Form.Group className="mb-3">
                                                <Form.Label>Danh mục</Form.Label>
                                                <Form.Select value={dish.categoryId} onChange={e => change(e, "categoryId")} required>
                                                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                                </Form.Select>
                                            </Form.Group>

                                            <Form.Group className="mb-3">
                                                <Form.Label>Giá (VNĐ)</Form.Label>
                                                <Form.Control type="number" value={dish.price} onChange={e => change(e, "price")} required />
                                            </Form.Group>

                                            <Form.Group className="mb-3">
                                                <Form.Label>Thời gian chuẩn bị (Phút)</Form.Label>
                                                <Form.Control type="text" value={dish.prepareTime} onChange={e => change(e, "prepareTime")} required />
                                            </Form.Group>

                                            <Form.Group className="mb-3">
                                                <Form.Label>Mô tả chi tiết</Form.Label>
                                                <Form.Control as="textarea" rows={3} value={dish.description} onChange={e => change(e, "description")} required />
                                            </Form.Group>

                                            <Form.Group className="mb-4">
                                                <Form.Label>Hình ảnh minh họa</Form.Label>
                                                <Form.Control type="file" ref={image} accept="image/*" />
                                            </Form.Group>

                                            <div className="d-flex gap-2">
                                                {loadingSubmit ? (
                                                    <MySpinner />
                                                ) : (
                                                    <>
                                                        <Button variant={editingDishId ? "warning" : "info"} type="submit" className="w-100">
                                                            {editingDishId ? "Lưu Cập Nhật" : "Lưu Món Ăn"}
                                                        </Button>
                                                        {editingDishId && (
                                                            <Button variant="secondary" type="button" onClick={cancelEdit}>
                                                                Hủy
                                                            </Button>
                                                        )}
                                                    </>
                                                )}
                                            </div>
                                        </Form>
                                    </Card.Body>
                                </Card>
                            </Col>

                            <Col md={7}>
                                <Card className="shadow-sm">
                                    <Card.Header className="bg-success text-white">Thực Đơn Của Tôi</Card.Header>
                                    <Card.Body>
                                        <Form.Group className="mb-3">
                                            <Form.Control type="text" placeholder="Tìm kiếm món ăn..." value={kw} onChange={e => setKw(e.target.value)} />
                                        </Form.Group>
                                        <Table striped bordered hover responsive>
                                            <thead>
                                                <tr>
                                                    <th>#</th>
                                                    <th>Hình ảnh</th>
                                                    <th>Tên món</th>
                                                    <th>Giá</th>
                                                    <th>Trạng thái</th>
                                                    <th>Hành động</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {myDishes.length === 0 ? (
                                                    <tr><td colSpan={5} className="text-center">Chưa có món ăn nào</td></tr>
                                                ) : myDishes.filter(d => d.name.toLowerCase().includes(kw.toLowerCase())).map((d, index) => (
                                                    <tr key={d.id}>
                                                        <td>{index + 1}</td>
                                                        <td><img src={d.image} alt={d.name} width={50} height={50} style={{ objectFit: 'cover' }} /></td>
                                                        <td>{d.name}</td>
                                                        <td>{d.price.toLocaleString("vi-VN")} VNĐ</td>
                                                        <td>
                                                            {d.active === false ? (
                                                                <span className="badge bg-danger">Ngừng bán</span>
                                                            ) : (
                                                                <span className="badge bg-success">Đang bán</span>
                                                            )}
                                                        </td>
                                                        <td>
                                                            <div className="d-flex gap-1">
                                                                <Button variant="warning" size="sm" onClick={() => startEdit(d)}>Sửa</Button>
                                                                <Button variant="danger" size="sm" onClick={() => deleteDish(d.id)} title="Ngừng kinh doanh món này">Ngừng bán</Button>
                                                            </div>
                                                            <div className="d-flex gap-1 mt-1">
                                                                <Button variant="info" size="sm" className="text-white flex-grow-1" onClick={() => openSetIngredients(d)}>Thêm Nguyên Liệu</Button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </Table>
                                        <div className="text-center mt-3">
                                            <Button variant="outline-success" onClick={() => setPage(page + 1)}>
                                                Tải thêm món ăn
                                            </Button>
                                        </div>
                                    </Card.Body>
                                </Card>
                            </Col>
                        </Row>
                    </Tab>
                    <Tab eventKey="stats" title="Thống Kê Kinh Doanh">
                        <Card className="shadow-sm">
                            <Card.Body>
                                <Row className="mb-4 align-items-end">
                                    <Col md={3}>
                                        <Form.Group>
                                            <Form.Label>Loại thống kê</Form.Label>
                                            <Form.Select value={statType} onChange={(e) => setStatType(e.target.value)}>
                                                <option value="REVENUE">Doanh thu</option>
                                                <option value="COUNT">Số lượng món</option>
                                            </Form.Select>
                                        </Form.Group>
                                    </Col>
                                    <Col md={3}>
                                        <Form.Group>
                                            <Form.Label>Theo mốc thời gian</Form.Label>
                                            <Form.Select value={statTime} onChange={(e) => setStatTime(e.target.value)}>
                                                <option value="DAY">Theo Ngày</option>
                                                <option value="WEEK">Theo Tuần</option>
                                                <option value="MONTH">Theo Tháng</option>
                                            </Form.Select>
                                        </Form.Group>
                                    </Col>
                                    <Col md={3}>
                                        <Form.Group>
                                            <Form.Label>Năm</Form.Label>
                                            <Form.Control type="number" value={statYear} onChange={(e) => setStatYear(e.target.value)} />
                                        </Form.Group>
                                    </Col>
                                    <Col md={3}>
                                        {loadingStats ? <MySpinner /> : <Button variant="info" onClick={fetchStats} className="w-100">Lấy Dữ Liệu</Button>}
                                    </Col>
                                </Row>

                                {statData && statData.length > 0 ? (
                                    <>
                                        <Row className="justify-content-center">
                                            <Col md={10}>
                                                <h5 className="text-center text-muted mb-3">
                                                    {statType === "REVENUE"
                                                        ? `Biểu đồ Doanh thu nhà hàng (Theo ${statTime === "MONTH" ? "Tháng" : statTime === "WEEK" ? "Tuần" : "Ngày"}) năm ${statYear}`
                                                        : `Biểu đồ Số lượng Món ăn được đặt (Theo ${statTime === "MONTH" ? "Tháng" : statTime === "WEEK" ? "Tuần" : "Ngày"}) năm ${statYear}`}
                                                </h5>
                                                <div style={{ height: '400px' }}>
                                                    {statType === "REVENUE" ? (
                                                        <Line
                                                            data={processTimeChartData()}
                                                            options={{
                                                                responsive: true,
                                                                maintainAspectRatio: false,
                                                                plugins: {
                                                                    legend: { position: 'top' },
                                                                }
                                                            }}
                                                        />
                                                    ) : (
                                                        <Bar
                                                            data={processTimeChartData()}
                                                            options={{
                                                                responsive: true,
                                                                maintainAspectRatio: false,
                                                                plugins: {
                                                                    legend: { position: 'top' },
                                                                },
                                                                scales: {
                                                                    y: {
                                                                        ticks: {
                                                                            precision: 0,
                                                                            stepSize: 1
                                                                        }
                                                                    }
                                                                }
                                                            }}
                                                        />
                                                    )}
                                                </div>
                                            </Col>
                                        </Row>
                                        <Row className="mt-5">
                                            <Col>
                                                <Table striped bordered hover size="sm">
                                                    <thead className="table-dark">
                                                        <tr>
                                                            <th>Thời gian</th>
                                                            <th>Tên món ăn</th>
                                                            <th>{statType === "REVENUE" ? "Doanh thu (VNĐ)" : "Số lượng (Phần)"}</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {statData.map((s, idx) => (
                                                            <tr key={idx}>
                                                                <td>{statTime === "MONTH" ? `Tháng ${s.time}` : (statTime === "WEEK" ? `Tuần ${s.time}` : `Ngày ${s.time}`)}</td>
                                                                <td>{s.dishName}</td>
                                                                <td className="text-danger fw-bold">{statType === "REVENUE" ? s.revenue?.toLocaleString("vi-VN") : s.quantity}</td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </Table>
                                            </Col>
                                        </Row>
                                    </>
                                ) : (
                                    <div style={{ height: '300px' }} className="d-flex justify-content-center align-items-center text-muted border rounded bg-light">
                                        {!statData ? "Vui lòng chọn tiêu chí và nhấn Lấy Dữ Liệu" : "Không có dữ liệu cho thời gian này!"}
                                    </div>
                                )}
                            </Card.Body>
                        </Card>
                    </Tab>
                </Tabs>
            </div>

            {/* Modal Thêm Nguyên Liệu */}
            <Modal show={showAddIngredientModal} onHide={() => !loadingAddIngredient && setShowAddIngredientModal(false)}>
                <Modal.Header closeButton={!loadingAddIngredient}>
                    <Modal.Title>Thêm Nguyên Liệu Mới</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form.Group className="mb-3">
                        <Form.Label>Tên nguyên liệu (*)</Form.Label>
                        <Form.Control
                            type="text"
                            placeholder="VD: Thịt bò Kobe"
                            value={newIngredient.name}
                            onChange={e => setNewIngredient({ ...newIngredient, name: e.target.value })}
                            disabled={loadingAddIngredient}
                        />
                    </Form.Group>
                    <Form.Group className="mb-3">
                        <Form.Label>Đơn vị tính (*)</Form.Label>
                        <Form.Control
                            type="text"
                            placeholder="VD: Kg, Lít, Bó..."
                            value={newIngredient.unit}
                            onChange={e => setNewIngredient({ ...newIngredient, unit: e.target.value })}
                            disabled={loadingAddIngredient}
                        />
                    </Form.Group>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowAddIngredientModal(false)} disabled={loadingAddIngredient}>
                        Hủy
                    </Button>
                    <Button variant="primary" onClick={submitNewIngredient} disabled={loadingAddIngredient}>
                        {loadingAddIngredient ? "Đang lưu..." : "Lưu Nguyên Liệu"}
                    </Button>
                </Modal.Footer>
            </Modal>

            {}
            <Modal show={showSetIngredientsModal} onHide={() => setShowSetIngredientsModal(false)} size="lg">
                <Modal.Header closeButton>
                    <Modal.Title>Thiết lập Nguyên Liệu: <span className="text-info">{selectedDishForIngredients?.name}</span></Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        <Form.Label className="mb-0 fw-bold">Chọn các nguyên liệu cấu thành món ăn</Form.Label>
                        <Button variant="outline-primary" size="sm" onClick={() => setShowAddIngredientModal(true)}>
                            + Tạo nguyên liệu mới vào kho
                        </Button>
                    </div>
                    <Form.Control
                        type="text"
                        placeholder="Nhập tên nguyên liệu để tìm kiếm nhanh..."
                        value={ingredientSearchKw}
                        onChange={e => setIngredientSearchKw(e.target.value)}
                        className="mb-3 border-info"
                    />
                    <div className="border p-3 rounded bg-light" style={{ maxHeight: '400px', overflowY: 'auto' }}>
                        {ingredients.filter(ing => ing.name.toLowerCase().includes(ingredientSearchKw.toLowerCase())).map(ing => (
                            <div key={ing.id} className="d-flex align-items-center mb-3 p-2 bg-white border rounded shadow-sm">
                                <Form.Check
                                    type="checkbox"
                                    label={<span className="fw-semibold text-dark">{ing.name} ({ing.unit})</span>}
                                    value={ing.id}
                                    onChange={e => handleIngredientChange(e, ing.id)}
                                    checked={selectedIngredients.includes(ing.id)}
                                    className="me-4 mb-0"
                                />
                                {selectedIngredients.includes(ing.id) && (
                                    <div className="d-flex align-items-center ms-auto">
                                        <span className="me-2 text-muted small">Định lượng:</span>
                                        <Form.Control
                                            type="number"
                                            size="sm"
                                            style={{ width: '90px' }}
                                            value={ingredientQuantities[ing.id] || 1}
                                            onChange={e => handleQuantityChange(e.target.value, ing.id)}
                                            min="1"
                                            required
                                        />
                                        <span className="ms-2 text-muted small">{ing.unit}</span>
                                    </div>
                                )}
                            </div>
                        ))}
                        {ingredients.length === 0 && <span className="text-muted small">Chưa có nguyên liệu nào trong hệ thống.</span>}
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowSetIngredientsModal(false)} disabled={loadingSetIngredients}>
                        Hủy
                    </Button>
                    <Button variant="success" onClick={submitSetIngredients} disabled={loadingSetIngredients}>
                        {loadingSetIngredients ? <MySpinner /> : "Lưu Thay Đổi"}
                    </Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
}

export default ChefDashboard;
