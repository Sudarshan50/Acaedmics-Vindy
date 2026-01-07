/**
 * Parses the raw API response and returns a clean list of courses.
 * @param {Array} data - The JSON array from the API.
 * @returns {Array} - Array of cleaned course objects.
 */
export const parseCourseData = (data) => {
  if (!Array.isArray(data)) return [];

  const courses = data.map((course) => ({
    course_code: course.course_code?.trim() || "",
    course_name: course.course_name?.replace(/\s+/g, ' ').trim() || "",
    total_credit: parseFloat(course.total_credit) || 0,
    slot_name: course.slot_name?.trim() || "",
    course_type_code: course.course_type_code?.trim() || "",
    instructor_name: course.instructor_name?.replace(/\s+/g, ' ').trim() || "",
    // s_status: 0 = active, 2 = dropped
    is_dropped: course.s_status === 2 || course.s_status === "2"
  }));

  // Sort: active courses first, dropped courses at the bottom
  return courses.sort((a, b) => {
    if (a.is_dropped === b.is_dropped) return 0;
    return a.is_dropped ? 1 : -1;
  });
};

/**
 * Generates a summary of credits grouped by category.
 * Excludes 'NR' (Non-Credit) from the total count.
 * @param {Array} courses - The cleaned list of courses.
 * @returns {Object} - { categorySummary: { [category]: credits }, totalCredits: number, nrCredits: number }
 */
export const generateCreditSummary = (courses) => {
  const summary = {};
  let totalCredits = 0;
  let nrCredits = 0;

  courses.forEach((course) => {
    // Skip dropped courses from credit calculation
    if (course.is_dropped) return;

    const category = course.course_type_code || "Unknown";
    const credits = course.total_credit;

    if (!summary[category]) {
      summary[category] = 0;
    }
    summary[category] += credits;

    if (category === "NR") {
      nrCredits += credits;
    } else {
      totalCredits += credits;
    }
  });

  return {
    categorySummary: summary,
    totalCredits,
    nrCredits,
  };
};

/**
 * Generates a summary of slots.
 * @param {Array} courses - The cleaned list of courses.
 * @returns {Object} - { slotCounts: { [slot]: count }, totalUniqueSlots: number }
 */
export const generateSlotSummary = (courses) => {
  const slotCounts = {};

  courses.forEach((course) => {
    // if (course.drop_flag) return; // Removed as per user request

    const slot = course.slot_name;
    if (slot) {
      if (!slotCounts[slot]) {
        slotCounts[slot] = 0;
      }
      slotCounts[slot]++;
    }
  });

  return {
    slotCounts,
    totalUniqueSlots: Object.keys(slotCounts).length,
  };
};
