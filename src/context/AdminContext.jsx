import axios from "axios";
import { createContext, useState } from "react";
import { toast } from "react-toastify";


export const AdminContext = createContext()

const AdminContextProvider = (props) => {

    const backendUrl = import.meta.env.VITE_BACKEND_URL

    const [aToken, setAToken] = useState(localStorage.getItem('aToken') ? localStorage.getItem('aToken') : '')

    const [appointments, setAppointments] = useState([])
    const [doctors, setDoctors] = useState([])
    const [doctorRequests, setDoctorRequests] = useState([])
    const [dashData, setDashData] = useState(false)

    // Getting all Doctors data from Database using API
    const getAllDoctors = async () => {

        try {

            const { data } = await axios.get(backendUrl + '/api/admin/all-doctors', { headers: { aToken } })
            if (data.success) {
                setDoctors(data.doctors)
            } else {
                toast.error(data.message)
            }

        } catch (error) {
            toast.error(error.message)
        }

    }

    // Function to change doctor availablity using API
    const changeAvailability = async (docId) => {
        try {

            const { data } = await axios.post(backendUrl + '/api/admin/change-availability', { docId }, { headers: { aToken } })
            if (data.success) {
                toast.success(data.message)
                getAllDoctors()
            } else {
                toast.error(data.message)
            }

        } catch (error) {
            console.log(error)
            toast.error(error.message)
        }
    }


    // Getting all appointment data from Database using API
    const getAllAppointments = async () => {

        try {

            const { data } = await axios.get(backendUrl + '/api/admin/appointments', { headers: { aToken } })
            if (data.success) {
                setAppointments(data.appointments.reverse())
            } else {
                toast.error(data.message)
            }

        } catch (error) {
            toast.error(error.message)
            console.log(error)
        }

    }

    const getDoctorRequests = async () => {

        try {

            const { data } = await axios.get(backendUrl + '/api/admin/doctor-requests', { headers: { aToken } })

            if (data.success) {
                setDoctorRequests(data.requests)
            } else {
                toast.error(data.message)
            }

        } catch (error) {
            console.log(error)
            toast.error(error.message)
        }

    }

    const updateDoctorRequestStatus = async (requestId, status) => {

        try {

            const { data } = await axios.post(backendUrl + '/api/admin/doctor-requests/status', { requestId, status }, { headers: { aToken } })

            if (data.success) {
                toast.success(data.message)
                getDoctorRequests()
            } else {
                toast.error(data.message)
            }

            return data.success

        } catch (error) {
            console.log(error)
            toast.error(error.message)
            return false
        }

    }

    // Function to update doctor details using API
    const updateDoctorDetails = async (docId, doctorData) => {
        try {

            const formData = new FormData()
            formData.append('docId', docId)
            formData.append('name', doctorData.name)
            formData.append('email', doctorData.email)
            formData.append('speciality', doctorData.speciality)
            formData.append('degree', doctorData.degree)
            formData.append('experience', doctorData.experience)
            formData.append('fees', Number(doctorData.fees))
            formData.append('about', doctorData.about)
            formData.append('address', JSON.stringify({ line1: doctorData.address1, line2: doctorData.address2 }))
            formData.append('available', doctorData.available)

            if (doctorData.password) {
                formData.append('password', doctorData.password)
            }

            if (doctorData.image) {
                formData.append('image', doctorData.image)
            }

            const { data } = await axios.post(backendUrl + '/api/admin/update-doctor', formData, { headers: { aToken } })

            if (data.success) {
                toast.success(data.message)
                getAllDoctors()
            } else {
                toast.error(data.message)
            }

            return data.success

        } catch (error) {
            toast.error(error.message)
            console.log(error)
            return false
        }
    }

    // Function to remove doctor using API
    const removeDoctor = async (docId) => {
        try {

            const { data } = await axios.post(backendUrl + '/api/admin/remove-doctor', { docId }, { headers: { aToken } })

            if (data.success) {
                toast.success(data.message)
                getAllDoctors()
            } else {
                toast.error(data.message)
            }

            return data.success

        } catch (error) {
            toast.error(error.message)
            console.log(error)
            return false
        }
    }

    // Function to cancel appointment using API
    const cancelAppointment = async (appointmentId) => {

        try {

            const { data } = await axios.post(backendUrl + '/api/admin/cancel-appointment', { appointmentId }, { headers: { aToken } })

            if (data.success) {
                toast.success(data.message)
                getAllAppointments()
            } else {
                toast.error(data.message)
            }

        } catch (error) {
            toast.error(error.message)
            console.log(error)
        }

    }

    // Getting Admin Dashboard data from Database using API
    const getDashData = async () => {
        try {

            const { data } = await axios.get(backendUrl + '/api/admin/dashboard', { headers: { aToken } })

            if (data.success) {
                setDashData(data.dashData)
            } else {
                toast.error(data.message)
            }

        } catch (error) {
            console.log(error)
            toast.error(error.message)
        }

    }

    const value = {
        aToken, setAToken,
        doctors,
        doctorRequests,
        getAllDoctors,
        getDoctorRequests,
        updateDoctorRequestStatus,
        changeAvailability,
        updateDoctorDetails,
        removeDoctor,
        appointments,
        getAllAppointments,
        getDashData,
        cancelAppointment,
        dashData
    }

    return (
        <AdminContext.Provider value={value}>
            {props.children}
        </AdminContext.Provider>
    )

}

export default AdminContextProvider
