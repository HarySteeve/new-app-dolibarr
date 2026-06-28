# SALARIES
- Documentation attributs pour type Salary
- Documentation attributs pour type SalaryPayments

- Creation types:
    - SalaryParsed
    - SalaryPaymentsParsed

- creation class salaryService:
    - CRUD salary:
        1. Salary createSalary(payload: SalaryParsed)
        2. Salary[] getSalaries(id?)
        3. Salary updateSalary(id, newValues)
        4. void deleteSalary(id)
    - SalaryParsed[] salariesCsvToParsed(file)
    - Purge all salaries
        1. void purgeAllSalaries()
    - Reouvrir une salaire et aussi toutes
        1. Salary reopenSalary(id)
        2. Salary[] reopenAllSalaries()

- creation class salaryPaymentsService:
    - CRUD salary:
        1. SalaryPayments[] createSalary(payload: SalaryPaymentsParsed)
        2. SalaryPayments[] getSalaryPayments(id?)
        3. SalaryPayments[] getSalaryPaymentsBySalary(idSalary)
        4. SalaryPayments updateSalaryPayments(id, newValues)
        5. void deleteSalaryPayments(id)
    - salaryPaymentsCsvToParsed(file)
    - purgeAllSalaryPayments()

- creation hooks 
    - useSalary:
        1. useCreateSalary(payload: SalaryParsed)
        2. useGetSalary(id?)
        3. mutation useUpdateSalary()
        4. mutation useDeleteSalary()
        5. usePurgeAllSalary()
    - useSalaryPayments
        1. useCreateSalaryPayments(payload: SalaryPaymentsParsed[])
        2. useGetSalaryPayments(id?)
        3. useGetSalaryPayments(idSalary)
        4. mutation useUpdateSalaryPayments()
        5. mutation useDeleteSalaryPayments()
        6. usePurgeAllSalaryPayments()

- creation utils: fonction parse qui appelle salariesCsvToParsed(file) && salaryPaymentsCsvToParsed(file)


{
    ref: 4,
    statut: true,
    status: true,
    employee: true,
    lastname: "Hary",
    gender: "homme",
    login: "HarySteeve",
    weeklyhours: 50,
    pass: "mdp"
}

Parameter	Value	Description	Parameter Type	Data Type
createUsersModel	
{
  "ref": 4,
  "statut": true,
  "status": true,
  "employee": true,
  "lastname": "Hary",
  "gender": "homme",
  "login": "HarySteeve",
  "weeklyhours": 50,
  "pass": "hImsghv2pqC0"
}

payload pour salary:
fk_user,
label,
datesp,
dateep,
amount,
note_private?
type_payment?
type_payment_code?

payload pour salaryPayments
fk_salary,
type_code?,
fk_typepayment?,
paiementtype?,
fk_account?,
accountid?,
bank_account?,
type_label?,
datep,
datepayed,
datev
amounts: {
    [createdSalary]
}