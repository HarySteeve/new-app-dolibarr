import { BrowserRouter, Routes, Route } from "react-router-dom";

// import LoginForm from "@/features/auth/admin/components/LoginForm";

import AdminLayout from "@/components/AdminLayout";
import { UserImport } from "@/features/users/import-reset/UserImport";

const AppRouter = () => {
  return (
    <BrowserRouter>
        <Routes>
            {/* Écran hors-ligne : Connexion autonome */}
            {/* <Route path="/" element={<LoginForm />} /> */}

            {/* Écrans sécurisés : Encapsulés sous le cadre GLPI Layout */}
            <Route path="/" element={<AdminLayout />}>
                <Route path="/admin/import" element={<UserImport />} />
            </Route>
        </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;