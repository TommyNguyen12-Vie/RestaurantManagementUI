import { useContext, useState } from "react";
import { Alert, Button, Container, Form, Table, Modal } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";
import cookies from "react-cookies";
import { MyCartContext, MyUserContext } from "../../configs/Contexts";
import { authApis, endpoints } from "../../configs/Apis";
import MySpinner from "../../components/MySpinner";

const Cart = () => {
    const { cartCounter, cartDispatch } = useContext(MyCartContext);
    const user = useContext(MyUserContext);
    const nav = useNavigate();
    const [loading, setLoading] = useState(false);

    const [showReservationModal, setShowReservationModal] = useState(false);
    const [isReserving, setIsReserving] = useState(false);
    const [numberOfPeople, setNumberOfPeople] = useState(1);
    const [arrivalDate, setArrivalDate] = useState("");

    const updateItem = (item, q) => {
        cartDispatch({
            type: "UPDATE_CART",
            payload: { id: item.id, quantity: parseInt(q) }
        });
    }

    const removeItem = (item) => {
        cartDispatch({
            type: "REMOVE_FROM_CART",
            payload: { id: item.id }
        });
    }

    const pay = async () => {
        if (!user) {
            alert("Vui lòng đăng nhập để thanh toán!");
            return;
        }

        if (Object.values(cartCounter).length === 0) {
            alert("Giỏ hàng rỗng!");
            return;
        }

        if (isReserving) {
            if (!numberOfPeople || numberOfPeople < 1) {
                alert("Vui lòng nhập số người hợp lệ!");
                return;
            }
            if (!arrivalDate) {
                alert("Vui lòng chọn thời gian đến quán!");
                return;
            }
        }

        setLoading(true);
        try {
            if (isReserving) {
                const formattedDate = arrivalDate.replace("T", " ") + ":00";
                
                let resReservation = await authApis().post(endpoints['reservation'], {
                    "numberOfPeople": parseInt(numberOfPeople),
                    "arrivalDate": formattedDate
                });

                if (resReservation.status !== 201 && resReservation.status !== 200) {
                    alert("Đặt bàn thất bại! Không thể tiến hành thanh toán.");
                    setLoading(false);
                    return;
                }
            }

            let cartItems = Object.values(cartCounter);
            let requestData = cartItems.map(c => ({
                id: c.id,
                name: c.name,
                unitPrice: c.price,
                quantity: c.quantity
            }));

            let res = await authApis().post(endpoints['orders'], requestData);
            if (res.status === 201 || res.status === 200) {
                cartDispatch({ type: "CLEAR_CART" });
                setShowReservationModal(false);
                nav('/orders');
            }
        } catch (ex) {
            console.error(ex);
            alert("Có lỗi xảy ra khi xử lý yêu cầu!");
        } finally {
            setLoading(false);
        }
    }

    if (Object.values(cartCounter).length === 0)
        return (
            <Container className="mt-5 text-center">
                <Alert variant="info">Giỏ hàng của bạn đang trống!</Alert>
                <Link to="/" className="btn btn-primary mt-3">Quay lại trang chủ để đặt món</Link>
            </Container>
        );

    return (
        <Container className="mt-4 mb-5">
            <h2 className="text-info text-center mb-4">GIỎ HÀNG CỦA BẠN</h2>

            <Table striped bordered hover responsive>
                <thead className="table-dark">
                    <tr>
                        <th>Tên món</th>
                        <th>Đơn giá</th>
                        <th>Số lượng</th>
                        <th>Thành tiền</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>
                    {Object.values(cartCounter).map(c => (
                        <tr key={c.id}>
                            <td>{c.name}</td>
                            <td>{c.price.toLocaleString("vi-VN")} VNĐ</td>
                            <td>
                                <Form.Control
                                    type="number"
                                    value={c.quantity}
                                    onChange={e => updateItem(c, e.target.value)}
                                    min="1"
                                    style={{ width: "80px" }}
                                />
                            </td>
                            <td>{(c.price * c.quantity).toLocaleString("vi-VN")} VNĐ</td>
                            <td className="text-center">
                                <Button variant="danger" size="sm" onClick={() => removeItem(c)}>&times;</Button>
                            </td>
                        </tr>
                    ))}
                    <tr>
                        <td colSpan="3" className="text-end fw-bold">Tổng cộng:</td>
                        <td colSpan="2" className="fw-bold text-danger">
                            {Object.values(cartCounter).reduce((sum, c) => sum + (c.price * c.quantity), 0).toLocaleString("vi-VN")} VNĐ
                        </td>
                    </tr>
                </tbody>
            </Table>

            <div className="d-flex justify-content-end mt-4">
                <Button variant="success" size="lg" onClick={() => {
                    if (user?.userRole === "ROLE_CHEF") {
                        setIsReserving(false);
                    }
                    setShowReservationModal(true);
                }} disabled={loading}>
                    {loading ? "Đang xử lý..." : "Đặt món"}
                </Button>
            </div>

            {/* Modal Đặt Bàn */}
            <Modal show={showReservationModal} onHide={() => !loading && setShowReservationModal(false)} centered>
                <Modal.Header closeButton={!loading}>
                    <Modal.Title className="text-info">
                        {user?.userRole === "ROLE_CHEF" ? "Xác nhận đặt món" : "Bạn có muốn đặt bàn không?"}
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {user?.userRole !== "ROLE_CHEF" ? (
                        <>
                            <Form.Group className="mb-3">
                                <Form.Check
                                    type="radio"
                                    label="Không, tôi mua mang đi (Takeaway)"
                                    name="reservationOption"
                                    id="takeaway"
                                    checked={!isReserving}
                                    onChange={() => setIsReserving(false)}
                                    disabled={loading}
                                />
                                <Form.Check
                                    type="radio"
                                    label="Có, tôi muốn đặt bàn dùng tại quán"
                                    name="reservationOption"
                                    id="reserve"
                                    className="mt-2"
                                    checked={isReserving}
                                    onChange={() => setIsReserving(true)}
                                    disabled={loading}
                                />
                            </Form.Group>

                            {isReserving && (
                                <>
                                    <Form.Group className="mt-3">
                                        <Form.Label>Số lượng người (*):</Form.Label>
                                        <Form.Control
                                            type="number"
                                            min="1"
                                            value={numberOfPeople}
                                            onChange={(e) => setNumberOfPeople(e.target.value)}
                                            placeholder="Nhập số người"
                                            disabled={loading}
                                        />
                                    </Form.Group>
                                    <Form.Group className="mt-3">
                                        <Form.Label>Thời gian đến quán (*):</Form.Label>
                                        <Form.Control
                                            type="datetime-local"
                                            value={arrivalDate}
                                            onChange={(e) => setArrivalDate(e.target.value)}
                                            disabled={loading}
                                        />
                                    </Form.Group>
                                </>
                            )}
                        </>
                    ) : (
                        <Alert variant="info" className="mb-0">
                            Bạn đang đặt món với tư cách Đầu Bếp (Takeaway).
                        </Alert>
                    )}
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowReservationModal(false)} disabled={loading}>
                        Hủy
                    </Button>
                    <Button variant="success" onClick={pay} disabled={loading}>
                        {loading ? <MySpinner /> : "Xác nhận Đặt món"}
                    </Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
}

export default Cart;
