import { RouterProvider } from "react-router-dom";

import router from "./router/index.jsx";
import AuthBootstrap from "./modules/identity/auth/components/AuthBootstrap.jsx";

function App() {
  return (
    <AuthBootstrap>
      <RouterProvider router={router} />
    </AuthBootstrap>
  );
}

export default App;
