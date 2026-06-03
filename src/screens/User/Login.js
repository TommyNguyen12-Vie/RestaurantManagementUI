import { useContext, useState } from "react";
import { Alert, Button, Container, Form } from "react-bootstrap";
import Apis, { authApis, endpoints } from "../../configs/Apis";
import cookies from "react-cookies";
import { MyDispatchContext, MyUserContext } from "../../configs/Contexts";
import { Navigate, useNavigate, useSearchParams } from "react-router-dom";
import MySpinner from "../../components/MySpinner";

const Login = () => {
    const userInfo = [{
        field: "username",
        title: "Tên đăng nhập",
        type: "text"
    }, {
        field: "password",
        title: "Mật khẩu",
        type: "password"
    }];

    const [userForm, setUserForm] = useState({});
    const [err, setErr] = useState();
    const [loading, setLoading] = useState(false);
    
    const user = useContext(MyUserContext); 
    const dispatch = useContext(MyDispatchContext);
    const nav = useNavigate();
    const [q] = useSearchParams();

    const validate = () => {
        for (let u of userInfo)
            if (!(u.field in userForm) || !userForm[u.field]) {
                setErr(`Vui lòng nhập ${u.title}!`);
                return false;
            }
        return true;
    }

    const login = async (e) => {
        e.preventDefault();

        if (validate() === true) {
            setErr("");
            
            try {
                setLoading(true);
                
                let res = await Apis.post(endpoints['login'], {...userForm});
                cookies.save('token', res.data.token);
                
                let { data } = await authApis().get(endpoints['profile']);
                cookies.save("user", data);

                dispatch({"type": "login", "payload": data});

                let next = q.get('next');
                if (next)
                    nav(next);
                else
                    nav('/');
            } catch (ex) {
                console.error(ex);
                if (ex.response && ex.response.data && typeof ex.response.data === 'string') {
                    setErr(ex.response.data);
                } else {
                    setErr("Đăng nhập thất bại. Vui lòng kiểm tra lại tài khoản và mật khẩu!");
                }
            } finally {
                setLoading(false);
            }
        }
    }

    if (user !== null)
        return <Navigate to="/" />

    return (
        <Container>
            <h1 className="text-center text-info mt-5 mb-4">ĐĂNG NHẬP</h1>
            <Form onSubmit={login} style={{ maxWidth: '500px', margin: '0 auto' }}>
                {err && <Alert variant="danger">{err}</Alert>}
                
                {userInfo.map(u => <Form.Group key={u.field} className="mb-3" controlId={u.field}>
                                        <Form.Label>{u.title}</Form.Label>
                                        <Form.Control type={u.type} placeholder={u.title} value={userForm[u.field] || ""} 
                                                      onChange={e => setUserForm({...userForm, [u.field]: e.target.value})} />
                                    </Form.Group>)}

                <Form.Group className="mb-3" controlId="button">
                    {loading === true ? <MySpinner /> : <Button variant="info" type="submit" className="w-100">Đăng nhập</Button>}
                </Form.Group>
            </Form>
        </Container>
    );
}

export default Login;
