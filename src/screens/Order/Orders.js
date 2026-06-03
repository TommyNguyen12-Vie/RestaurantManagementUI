import { useContext, useEffect, useState } from "react";
import { Button, Container, Table, Modal, Alert, Badge } from "react-bootstrap";
import { MyUserContext } from "../../configs/Contexts";
import { Navigate, useLocation } from "react-router-dom";
import { authApis, endpoints } from "../../configs/Apis";
import MySpinner from "../../components/MySpinner";
import moment from "moment";

const Orders = () => {
    const user = useContext(MyUserContext);
    const location = useLocation();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [showModal, setShowModal] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);

    useEffect(() => {
        const fetchOrders = async () => {
            setLoading(true);
            try {
                let res = await authApis().get(endpoints['my-orders']);
                let sortedOrders = res.data.sort((a, b) => b.id - a.id);

                let ordersWithDetails = await Promise.all(sortedOrders.map(async (order) => {
                    try {
                        let detailRes = await authApis().get(endpoints['order-details'](order.id));
                        let details = detailRes.data;
                        let total = details.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
                        return { ...order, totalAmount: total, fetchedDetails: details };
                    } catch (err) {
                        console.error(`Không thể tải chi tiết đơn hàng ${order.id}`, err);
                        return { ...order, totalAmount: 0 };
                    }
                }));

                setOrders(ordersWithDetails);
            } catch (ex) {
                console.error(ex);
                let errorMsg = "Chưa thể tải lịch sử đơn hàng.";
                if (ex.response) {
                    if (ex.response.status === 404) {
                        errorMsg = "Lỗi 404: Không tìm thấy API (Bạn chắc chắn Backend đã chạy thành công chứ?)";
                    } else if (ex.response.data) {
                        if (typeof ex.response.data === 'string') {
                            errorMsg = `Lỗi Backend: ${ex.response.data}`;
                        } else if (ex.response.data.message) {
                            errorMsg = `Lỗi Backend: ${ex.response.data.message}`;
                        } else {
                            errorMsg = `Lỗi Backend: ${JSON.stringify(ex.response.data)}`;
                        }
                    } else {
                        errorMsg = `Lỗi Backend: Status ${ex.response.status}`;
                    }
                } else if (ex.request) {
                    errorMsg = "Không thể kết nối đến Backend (Máy chủ tắt hoặc mất mạng).";
                }
                setError(errorMsg);
            } finally {
                setLoading(false);
            }
        };

        if (user) {
            fetchOrders();
        }
    }, [user]);

    if (!user) {
        return <Navigate to="/login" />
    }

    if (user.userRole === "ROLE_CHEF") {
        return <Navigate to="/" />
    }

    const handleCheckout = async (orderId) => {
        try {
            setLoading(true);
            let res = await authApis().post(endpoints['checkout'](orderId));

            if (res.data && res.data.sessionUrl) {
                window.location.href = res.data.sessionUrl;
            } else {
                alert("Không nhận được URL thanh toán từ hệ thống.");
            }
        } catch (ex) {
            console.error(ex);
            alert("Lỗi khi tạo phiên thanh toán!");
        } finally {
            setLoading(false);
        }
    };

    const handleViewDetails = (order) => {
        setSelectedOrder(order);
        setShowModal(true);
    };

    const getOrderDetails = (order) => {
        if (!order) return [];
        return order.fetchedDetails || [];
    };

    const getTotalAmount = (order) => {
        if (order.totalAmount !== undefined) return order.totalAmount;
        let details = getOrderDetails(order);
        return details.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
    };

    const getOrderId = (order) => {
        return order.orderId || order.id || order.orderID;
    };

    return (
        <Container className="mt-5 mb-5">
            <h2 className="text-info text-center mb-4">LỊCH SỬ ĐẶT MÓN</h2>

            {error && <Alert variant="danger">{error}</Alert>}

            {loading && <div className="text-center"><MySpinner /></div>}

            {!loading && orders.length === 0 && !error && (
                <Alert variant="info" className="text-center">Bạn chưa có đơn hàng nào.</Alert>
            )}

            {!loading && orders.length > 0 && (
                <Table striped bordered hover responsive className="bg-white shadow-sm">
                    <thead className="table-dark">
                        <tr>
                            <th>Mã Đơn (OrderID)</th>
                            <th>Ngày Đặt</th>
                            <th>Tổng Tiền</th>
                            <th>Trạng Thái</th>
                            <th className="text-center">Hành Động</th>
                        </tr>
                    </thead>
                    <tbody>
                        {orders.map((o, idx) => {
                            const orderId = getOrderId(o);
                            const totalAmount = getTotalAmount(o);
                            return (
                                <tr key={orderId || idx}>
                                    <td>#{orderId}</td>
                                    <td>{o.createdDate ? moment(o.createdDate).format("DD/MM/YYYY HH:mm") : "Vừa xong"}</td>
                                    <td className="fw-bold text-danger">{totalAmount.toLocaleString("vi-VN")} VNĐ</td>
                                    <td>
                                        {o.status === "PAID" ? (
                                            <Badge bg="success">Đã thanh toán</Badge>
                                        ) : (
                                            <Badge bg="warning" text="dark">Chưa thanh toán</Badge>
                                        )}
                                    </td>
                                    <td className="text-center">
                                        <Button variant="info" size="sm" className="me-2 text-white" onClick={() => handleViewDetails(o)}>
                                            Xem chi tiết
                                        </Button>
                                        {o.status !== "PAID" && (
                                            <Button variant="primary" size="sm" onClick={() => handleCheckout(orderId)}>
                                                Thanh toán (Stripe)
                                            </Button>
                                        )}
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </Table>
            )}

            {/* Modal hiển thị chi tiết đơn hàng */}
            <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" centered>
                <Modal.Header closeButton>
                    <Modal.Title className="text-info">
                        Chi Tiết Đơn Hàng #{selectedOrder?.id}
                    </Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {selectedOrder && (
                        <Table bordered hover responsive>
                            <thead className="table-light">
                                <tr>
                                    <th>Tên món</th>
                                    <th>Đơn giá</th>
                                    <th>Số lượng</th>
                                    <th>Thành tiền</th>
                                </tr>
                            </thead>
                            <tbody>
                                {getOrderDetails(selectedOrder).map((item, idx) => {
                                    const itemName = item.name || item.dishName || item.dishId?.name || item.dish?.name || "Món ăn";
                                    const itemPrice = item.unitPrice || item.price || 0;
                                    const itemQty = item.quantity || 1;
                                    return (
                                        <tr key={item.id || idx}>
                                            <td>{itemName}</td>
                                            <td>{itemPrice.toLocaleString("vi-VN")} VNĐ</td>
                                            <td>{itemQty}</td>
                                            <td>{(itemPrice * itemQty).toLocaleString("vi-VN")} VNĐ</td>
                                        </tr>
                                    );
                                })}
                                <tr>
                                    <td colSpan="3" className="text-end fw-bold">Tổng cộng:</td>
                                    <td className="fw-bold text-danger">
                                        {getTotalAmount(selectedOrder).toLocaleString("vi-VN")} VNĐ
                                    </td>
                                </tr>
                            </tbody>
                        </Table>
                    )}
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => setShowModal(false)}>
                        Đóng
                    </Button>
                </Modal.Footer>
            </Modal>
        </Container>
    );
};

export default Orders;
