import config from "../../config";
import apiClient from "../../lib/apiClient";

export interface VolunteerApplication {
  _id: string;
  // Personal Information
  name: string;
  fatherName: string;
  mobileNumber: string;
  mobileCountryCode: string;
  email: string;
  
  // Professional Information
  currentProfession: string;
  organizationName: string;
  workplaceAddress: string;
  
  // Current Address
  currentDivision: string;
  currentDistrict: string;
  currentUpazila: string;
  currentUnion: string;
  currentFullAddress: string;
  
  // Permanent Address
  permanentDivision: string;
  permanentDistrict: string;
  permanentUpazila: string;
  permanentUnion: string;
  permanentFullAddress: string;
  
  // Overseas (if applicable)
  overseasCountry?: string;
  overseasAddress?: string;
  
  // Social Media
  facebookId?: string;
  linkedinId?: string;
  whatsappNumber?: string;
  whatsappCountryCode?: string;
  telegramNumber?: string;
  telegramCountryCode?: string;
  fbNotUsed: boolean;
  
  // Educational Qualification
  educationMedium: string;
  educationLevel: string;
  currentClassYear: string;
  departmentDegree?: string;
  lastInstitutionName: string;
  
  // Previous Volunteer Experience
  wasVolunteer: boolean;
  previousProjectName?: string;
  previousProjectLocation?: string;
  previousBatch?: string;
  previousBeneficiariesCount?: number;
  
  // Profile Image
  profileImage?: string;
  
  // Status
  status: 'pending' | 'approved' | 'rejected';
  
  createdAt: string;
  updatedAt: string;
}

export interface CreateVolunteerApplicationData {
  // Personal Information
  name: string;
  fatherName: string;
  mobileNumber: string;
  mobileCountryCode: string;
  email: string;
  
  // Professional Information
  currentProfession: string;
  organizationName: string;
  workplaceAddress: string;
  
  // Current Address
  currentDivision: string;
  currentDistrict: string;
  currentUpazila: string;
  currentUnion: string;
  currentFullAddress: string;
  
  // Permanent Address
  permanentDivision: string;
  permanentDistrict: string;
  permanentUpazila: string;
  permanentUnion: string;
  permanentFullAddress: string;
  
  // Overseas (if applicable)
  overseasCountry?: string;
  overseasAddress?: string;
  
  // Social Media
  facebookId?: string;
  linkedinId?: string;
  whatsappNumber?: string;
  whatsappCountryCode?: string;
  telegramNumber?: string;
  telegramCountryCode?: string;
  fbNotUsed: boolean;
  
  // Educational Qualification
  educationMedium: string;
  educationLevel: string;
  currentClassYear: string;
  departmentDegree?: string;
  lastInstitutionName: string;
  
  // Previous Volunteer Experience
  wasVolunteer: boolean;
  previousProjectName?: string;
  previousProjectLocation?: string;
  previousBatch?: string;
  previousBeneficiariesCount?: number;
  
  // Profile Image
  profileImage?: File | null;
}

// Create a new volunteer application
export const createVolunteerApplication = async (
  applicationData: CreateVolunteerApplicationData
): Promise<{ success: boolean; data?: VolunteerApplication; message?: string }> => {
  try {
    const formData = new FormData();
    
    // Personal Information
    formData.append("name", applicationData.name);
    formData.append("fatherName", applicationData.fatherName);
    formData.append("mobileNumber", applicationData.mobileNumber);
    formData.append("mobileCountryCode", applicationData.mobileCountryCode);
    formData.append("email", applicationData.email);
    
    // Professional Information
    formData.append("currentProfession", applicationData.currentProfession);
    formData.append("organizationName", applicationData.organizationName);
    formData.append("workplaceAddress", applicationData.workplaceAddress);
    
    // Current Address
    formData.append("currentDivision", applicationData.currentDivision);
    formData.append("currentDistrict", applicationData.currentDistrict);
    formData.append("currentUpazila", applicationData.currentUpazila);
    formData.append("currentUnion", applicationData.currentUnion);
    formData.append("currentFullAddress", applicationData.currentFullAddress);
    
    // Permanent Address
    formData.append("permanentDivision", applicationData.permanentDivision);
    formData.append("permanentDistrict", applicationData.permanentDistrict);
    formData.append("permanentUpazila", applicationData.permanentUpazila);
    formData.append("permanentUnion", applicationData.permanentUnion);
    formData.append("permanentFullAddress", applicationData.permanentFullAddress);
    
    // Overseas (if applicable)
    if (applicationData.overseasCountry) {
      formData.append("overseasCountry", applicationData.overseasCountry);
    }
    if (applicationData.overseasAddress) {
      formData.append("overseasAddress", applicationData.overseasAddress);
    }
    
    // Social Media
    formData.append("fbNotUsed", String(applicationData.fbNotUsed));
    if (applicationData.facebookId) {
      formData.append("facebookId", applicationData.facebookId);
    }
    if (applicationData.linkedinId) {
      formData.append("linkedinId", applicationData.linkedinId);
    }
    if (applicationData.whatsappNumber) {
      formData.append("whatsappNumber", applicationData.whatsappNumber);
      formData.append("whatsappCountryCode", applicationData.whatsappCountryCode || "+880");
    }
    if (applicationData.telegramNumber) {
      formData.append("telegramNumber", applicationData.telegramNumber);
      formData.append("telegramCountryCode", applicationData.telegramCountryCode || "+880");
    }
    
    // Educational Qualification
    formData.append("educationMedium", applicationData.educationMedium);
    formData.append("educationLevel", applicationData.educationLevel);
    formData.append("currentClassYear", applicationData.currentClassYear);
    if (applicationData.departmentDegree) {
      formData.append("departmentDegree", applicationData.departmentDegree);
    }
    formData.append("lastInstitutionName", applicationData.lastInstitutionName);
    
    // Previous Volunteer Experience
    formData.append("wasVolunteer", String(applicationData.wasVolunteer));
    if (applicationData.wasVolunteer) {
      if (applicationData.previousProjectName) {
        formData.append("previousProjectName", applicationData.previousProjectName);
      }
      if (applicationData.previousProjectLocation) {
        formData.append("previousProjectLocation", applicationData.previousProjectLocation);
      }
      if (applicationData.previousBatch) {
        formData.append("previousBatch", applicationData.previousBatch);
      }
      if (applicationData.previousBeneficiariesCount !== undefined) {
        formData.append("previousBeneficiariesCount", String(applicationData.previousBeneficiariesCount));
      }
    }
    
    // Profile Image
    if (applicationData.profileImage) {
      formData.append("profileImage", applicationData.profileImage);
    }
    
    const response = await fetch(`${config.api.baseUrl}/volunteers`, {
      method: "POST",
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to submit volunteer application");
    }

    return { success: true, data: data.data || data };
  } catch (error) {
    console.error("Error creating volunteer application:", error);
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to submit volunteer application",
    };
  }
};

export type VolunteerStatus = VolunteerApplication['status'];

type AdminResponse<T> = {
  success: boolean;
  data: T;
  message?: string;
  pagination?: { currentPage: number; totalPages: number; totalItems: number; itemsPerPage: number };
};

/* Admin calls. They throw an Error with the API's message when they fail. */

export const getVolunteerApplications = async (params: {
  page?: number;
  limit?: number;
  status?: VolunteerStatus;
  searchTerm?: string;
}) => (await apiClient.get<AdminResponse<VolunteerApplication[]>>('/volunteers', { params })).data;

export const updateVolunteerApplicationStatus = async (id: string, status: VolunteerStatus) =>
  (await apiClient.patch<AdminResponse<VolunteerApplication>>(`/volunteers/${id}/status`, { status })).data;

export const deleteVolunteerApplication = async (id: string) =>
  (await apiClient.delete<AdminResponse<undefined>>(`/volunteers/${id}`)).data;
