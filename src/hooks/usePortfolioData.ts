import { useEffect, useState } from 'react';
import { Achievement, Experience, Project } from '../types';
import {
  fetchAchievements,
  fetchCareers,
  fetchOrganizations,
  fetchProjects,
  getCachedAchievements,
  getCachedCareers,
  getCachedOrganizations,
  getCachedProjects,
} from '../utils/adminData';

export function useProjects(): Project[] {
  const [projects, setProjects] = useState<Project[]>(getCachedProjects);
  useEffect(() => {
    let active = true;
    fetchProjects().then((data) => {
      if (active) setProjects(data);
    });
    return () => {
      active = false;
    };
  }, []);
  return projects;
}

export function useCareers(): Experience[] {
  const [careers, setCareers] = useState<Experience[]>(getCachedCareers);
  useEffect(() => {
    let active = true;
    fetchCareers().then((data) => {
      if (active) setCareers(data);
    });
    return () => {
      active = false;
    };
  }, []);
  return careers;
}

export function useOrganizations(): Experience[] {
  const [orgs, setOrgs] = useState<Experience[]>(getCachedOrganizations);
  useEffect(() => {
    let active = true;
    fetchOrganizations().then((data) => {
      if (active) setOrgs(data);
    });
    return () => {
      active = false;
    };
  }, []);
  return orgs;
}

export function useAchievements(): Achievement[] {
  const [achievements, setAchievements] = useState<Achievement[]>(getCachedAchievements);
  useEffect(() => {
    let active = true;
    fetchAchievements().then((data) => {
      if (active) setAchievements(data);
    });
    return () => {
      active = false;
    };
  }, []);
  return achievements;
}
