import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  user: null,
  accessToken: null,
  refreshToken: null,
  profilePhoto: null,
  profilePhotoPreview: null,
  name: '',
  cnic: '',
  dob: '',
  email: '',
  phoneNumber: '',
  gender: '',
  maritalStatus: '',
  about: ''
}

const profileSlice = createSlice({
  name: 'profile',
  initialState, 
  reducers: {
    updateProfile: (state, action) => {
      return { ...state, ...action.payload }
    },
    setUser: (state, action) => {
      state.user = action.payload.user
      state.accessToken = action.payload.accessToken
      state.refreshToken = action.payload.refreshToken
    },
    updateTokens: (state, action) => {
      state.accessToken = action.payload.accessToken
      state.refreshToken = action.payload.refreshToken
    },
    logoutUser: (state) => {
      if (state.user) {
        localStorage.removeItem(`formDraft_profile_${state.user.id}`);
        localStorage.removeItem(`formDraft_sections_${state.user.id}`);
      }
      state.user = null
      state.accessToken = null
      state.refreshToken = null
    }
  }
})

export const { updateProfile, setUser, updateTokens, logoutUser } = profileSlice.actions
export default profileSlice.reducer