import { BrowserRouter, Routes, Route } from "react-router-dom";

// import LoginForm from "@/features/auth/admin/components/LoginForm";

import AdminLayout from "@/components/AdminLayout";
import { GlobalImport } from "@/features/import-reset/GlobalImport";
import ListUsers from "@/features/users/crud/ListUsers";
import ListSalaries from "@/features/salaries/crud/ListSalaries";
import CreateSalary from "@/features/salaries/crud/CreateSalary";
import Dashboard from "@/features/dashboard/Dashboard";
import CreateHoliday from "@/features/holidays/crud/CreateHoliday";
import ListHolidays from "@/features/holidays/crud/ListHolidays";
import ListUsersGenerateSalaries from "@/features/salaries/crud/create-salaries-multiples/ListUsersGenerateSalaries";
import ListUsersWtFilters from "@/features/users/crud/ListUsersWtFilters";
import DetailPageTemplate from "@/features/_templates/DetailPageTemplate";
import DetailsUser from "@/features/users/crud/DetailsUser";
import ListUsersGenerateSalariesAlea from "@/features/salaries/crud/create-salaries-multiples/ListUsersGenerateSalariesAlea";
import ListUsersGeneratePaymentsAlea from "@/features/salaries/payments/crud/create-payment-multiples/ListUsersGeneratePaymentsAlea";
import ListSalariesUserMoisAnneeAlea from "@/features/salaries/crud/ListSalariesUserMoisAnneeAlea";
import ListDetailsTableauCroise from "@/features/salaries/crud/ListDetailsTableauCroise";

const AppRouter = () => {
  return (
    <BrowserRouter>
        <Routes>
            {/* Écran hors-ligne : Connexion autonome */}
            {/* <Route path="/" element={<LoginForm />} /> */}

            {/* Écrans sécurisés : Encapsulés sous le cadre GLPI Layout */}
            <Route element={<AdminLayout />}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/admin/import" element={<GlobalImport />} />
                <Route path="/users" element={<ListUsers />} />
                <Route path="/users/withoutfilters" element={<ListUsersWtFilters />} />
                <Route path="/users/:idUser" element={<DetailsUser />} />
                <Route path="/salaries" element={<ListSalaries />} />
                <Route path="/salaries/create" element={<CreateSalary />} />
                <Route path="/salaries/alea" element={<ListSalariesUserMoisAnneeAlea />} />
                <Route path="/salaries/alea/details" element={<ListDetailsTableauCroise />} />
                <Route path="/salaries/users" element={<ListUsersGenerateSalaries />} />
                <Route path="/salaries/users/alea" element={<ListUsersGenerateSalariesAlea />} />
                <Route path="/payments/users/alea" element={<ListUsersGeneratePaymentsAlea />} />

                <Route path="/holidays/create" element={<CreateHoliday />} />
                <Route path="/holidays/" element={<ListHolidays />} />
                <Route path="/holidays/modif/:id" element={<CreateHoliday />} />

                <Route path="/DetailPageTemplate" element={<DetailPageTemplate />} />
            </Route>
        </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;