import { BrowserRouter, Routes, Route } from "react-router-dom";

// import LoginForm from "@/features/auth/admin/components/LoginForm";

import AdminLayout from "@/components/AdminLayout";
import { GlobalImport } from "@/features/import-reset/GlobalImport";
import ListUsers from "@/features/users/crud/ListUsers";

const AppRouter = () => {
  return (
    <BrowserRouter>
        <Routes>
            {/* Écran hors-ligne : Connexion autonome */}
            {/* <Route path="/" element={<LoginForm />} /> */}

            {/* Écrans sécurisés : Encapsulés sous le cadre GLPI Layout */}
            <Route path="/" element={<AdminLayout />}>
                <Route path="/admin/import" element={<GlobalImport />} />
                <Route path="/users" element={<ListUsers />} />
            </Route>
        </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;