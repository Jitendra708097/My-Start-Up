import axiosClient from "../../api/axios";

export const fetchContactsApi =  () => axiosClient.get('/user/contact');
export const deleteContactApi =  (contactId) => axiosClient.delete(`/user/contact/${contactId}`);
