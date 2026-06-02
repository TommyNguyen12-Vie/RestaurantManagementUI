import { useRef, useState } from "react";
import { Alert, Button, Container, Form } from "react-bootstrap";
import Apis, { endpoints } from "../../configs/Apis";
import { useNavigate } from "react-router-dom";
import MySpinner from "../../components/MySpinner";

const Register = () => {
    const userInfo = [{
        field: "firstName",
        title: "Tên",
        type: "text"
    }, {
        field: "lastName",
        title: "Họ và chữ lót",
        type: "text"
    }, {
        field: "email",
        title: "Email",
        type: "email"
    }, {
        field: "phone",
        title: "Số điện thoại",
        type: "tel"
    }, {
        field: "username",
        title: "Tên đăng nhập",
        type: "text"
    }, {
        field: "password",
        title: "Mật khẩu",
        type: "password"
    }, {
        field: "confirm",
        title: "Xác nhận mật khẩu",
        type: "password"
    }];

    const [user, setUser] = useState({
        "userRole": "ROLE_USER" // Default role
    });
    const [err, setErr] = useState();
    const avatar = useRef();
    const [loading, setLoading] = useState(false);
    const nav = useNavigate();

    const validate = () => {
        for (let u of userInfo)
            if (!(u.field in user) || !user[u.field]) {
                setErr(`Vui lòng nhập ${u.title}!`);
                return false;
            }

        if (user.password !== user.confirm) {
            setErr('Mật khẩu KHÔNG khớp!');
            return false;
        }

        if (avatar.current.files.length === 0) {
            setErr("Vui lòng chọn ảnh đại diện!");
            return false;
        }

        return true;
    }

    const register = async (e) => {
        e.preventDefault();

        if (validate() === true) {
            setErr("");
            let form = new FormData();
            for (let key of Object.keys(user)) {
                if (key !== 'confirm') {
                    form.append(key, user[key]);
                }
            }

            if (avatar.current.files.length > 0) {
                form.append('file', avatar.current.files[0]);
            }

            try {
                setLoading(true);
                let res = await Apis.post(endpoints['register'], form, {
                    headers: {
                        'Content-Type': 'multipart/form-data'
                    }
                });

                if (res.status === 201)
                    nav('/login');
                else
                    setErr("Hệ thống bị lỗi!");
            } catch (ex) {
                console.error(ex);
                if (ex.response && ex.response.data && typeof ex.response.data === 'string') {
                    setErr(ex.response.data);
                } else {
                    setErr("Có lỗi xảy ra trong quá trình đăng ký!");
                }
            } finally {
                setLoading(false);
            }
        }
    }

    return (
        <Container>
            <h1 className="text-center text-info mt-5 mb-4">ĐĂNG KÝ NGƯỜI DÙNG</h1>
            
            <Form onSubmit={register} style={{ maxWidth: '600px', margin: '0 auto' }}>
                {err && <Alert variant="danger">{err}</Alert>}
                
                {userInfo.map(u => <Form.Group key={u.field} className="mb-3" controlId={u.field}>
                                        <Form.Label>{u.title} (*)</Form.Label>
                                        <Form.Control type={u.type} placeholder={u.title} value={user[u.field] || ""} 
                                                      onChange={e => setUser({...user, [u.field]: e.target.value})} />
                                    </Form.Group>)}

                <Form.Group className="mb-3" controlId="avatar">
                    <Form.Label>Ảnh đại diện (*)</Form.Label>
                    <Form.Control type="file" ref={avatar} accept=".png,.jpg,.jpeg" />
                </Form.Group>
                
                <Form.Group className="mb-4">
                    <Form.Label>Vai trò đăng ký</Form.Label>
                    <Form.Select value={user.userRole} onChange={(e) => setUser({...user, "userRole": e.target.value})}>
                        <option value="ROLE_USER">Khách hàng (Customer)</option>
                        <option value="ROLE_CHEF">Đầu bếp (Chef)</option>
                    </Form.Select>
                </Form.Group>

                <Form.Group className="mb-5">
                    {loading === true ? <MySpinner /> : <Button variant="info" type="submit" className="w-100">Đăng ký</Button>}
                </Form.Group>
            </Form>
        </Container>
    );
}

export default Register;
