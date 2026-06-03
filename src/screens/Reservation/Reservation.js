import { useContext, useState, useEffect } from "react";
import { Alert, Button, Container, Form, Row, Col, Table, Badge } from "react-bootstrap";
import { authApis, endpoints } from "../../configs/Apis";
import { MyUserContext } from "../../configs/Contexts";
import { Navigate } from "react-router-dom";
import moment from "moment";

const Reservation = () => {
    const user = useContext(MyUserContext);
    const [numberOfPeople, setNumberOfPeople] = useState(1);
    const [reservationDate, setReservationDate] = useState("");
    const [reservationTime, setReservationTime] = useState("");
    const [loading, setLoading] = useState(false);
    const [msg, setMsg] = useState(null);
    const [error, setError] = useState(null);
    const [recentReservations, setRecentReservations] = useState([]);

    const loadReservations = async () => {
        try {
            let res = await authApis().get(endpoints['reservation']);
            setRecentReservations(res.data);
        } catch (ex) {
            console.error("Lỗi khi tải danh sách đặt bàn", ex);
        }
    };

    useEffect(() => {
        if (user !== null) {
            loadReservations();
        }
    }, [user]);

    if (user === null) {
        return <Navigate to="/login" />
    }

    if (user.userRole === "ROLE_CHEF") {
        return <Navigate to="/" />
    }

    const submitReservation = async (e) => {
        e.preventDefault();
        setMsg(null);
        setError(null);

        if (!reservationDate || !reservationTime) {
            setError("Vui lòng chọn ngày và giờ đặt bàn!");
            return;
        }

        const arrivalDateStr = `${reservationDate} ${reservationTime}:00`;

        setLoading(true);
        try {
            let res = await authApis().post(endpoints['reservation'], {
                numberOfPeople: parseInt(numberOfPeople),
                arrivalDate: arrivalDateStr
            });

            if (res.status === 201 || res.status === 200) {
                setMsg("Đặt bàn thành công! Chúng tôi sẽ liên hệ lại với bạn sớm nhất.");
                
                // Refresh list from server
                loadReservations();

                setNumberOfPeople(1);
                setReservationDate("");
                setReservationTime("");
            }
        } catch (ex) {
            console.error(ex);
            if (ex.response && ex.response.data) {
                if (typeof ex.response.data === 'object') {
                    if (ex.response.data.error && ex.response.data.status) {
                        setError(`Lỗi hệ thống: ${ex.response.data.error}`);
                    } else {
                        setError(Object.values(ex.response.data).join('\n'));
                    }
                } else {
                    setError(ex.response.data);
                }
            } else {
                setError("Có lỗi xảy ra, vui lòng thử lại sau.");
            }
        } finally {
            setLoading(false);
        }
    }

    return (
        <Container className="mt-5 mb-5" style={{ maxWidth: '600px' }}>
            <h2 className="text-center text-info mb-4">ĐẶT BÀN TRƯỚC</h2>

            {msg && <Alert variant="success">{msg}</Alert>}
            {error && <Alert variant="danger">{error}</Alert>}

            <Form onSubmit={submitReservation} className="shadow p-4 rounded bg-white">
                <Form.Group className="mb-3">
                    <Form.Label>Số người tham gia</Form.Label>
                    <Form.Control
                        type="number"
                        min="1"
                        value={numberOfPeople}
                        onChange={e => setNumberOfPeople(e.target.value)}
                        required
                    />
                </Form.Group>

                <Row>
                    <Col md={6}>
                        <Form.Group className="mb-3">
                            <Form.Label>Ngày đến</Form.Label>
                            <Form.Control
                                type="date"
                                value={reservationDate}
                                onChange={e => setReservationDate(e.target.value)}
                                required
                            />
                        </Form.Group>
                    </Col>
                    <Col md={6}>
                        <Form.Group className="mb-3">
                            <Form.Label>Giờ đến</Form.Label>
                            <Form.Control
                                type="time"
                                value={reservationTime}
                                onChange={e => setReservationTime(e.target.value)}
                                required
                            />
                        </Form.Group>
                    </Col>
                </Row>

                <div className="d-grid mt-4">
                    <Button variant="info" type="submit" size="lg" disabled={loading}>
                        {loading ? "Đang xử lý..." : "Xác nhận Đặt Bàn"}
                    </Button>
                </div>
            </Form>

            {recentReservations.length > 0 && (
                <div className="mt-5 shadow p-4 rounded bg-white">
                    <h4 className="text-success mb-3">Lịch sử đặt bàn của bạn</h4>
                    <Table striped bordered hover responsive>
                        <thead className="table-success">
                            <tr>
                                <th>Số người</th>
                                <th>Thời gian đặt</th>
                                <th>Thời gian đến</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentReservations.map((r, idx) => (
                                <tr key={idx}>
                                    <td>{r.numberOfPeople} người</td>
                                    <td className="text-muted small">{moment(r.createdDate).format("DD/MM/YYYY HH:mm")}</td>
                                    <td className="fw-bold">{moment(r.arrivalDate).format("DD/MM/YYYY HH:mm")}</td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                </div>
            )}
        </Container>
    );
}

export default Reservation;
