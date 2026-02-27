// Demo data generator for quick testing
export const generateDemoData = () => {
  const teams = [
    { name: 'Thunder Strikers', logo: '⚡' },
    { name: 'Phoenix Warriors', logo: '🔥' },
    { name: 'Ocean Titans', logo: '🌊' },
    { name: 'Mountain Kings', logo: '⛰️' }
  ];

  const captains = [
    { name: 'Virat Sharma', gender: 'Male' },
    { name: 'Rohit Patel', gender: 'Male' },
    { name: 'MS Kumar', gender: 'Male' },
    { name: 'Smriti Verma', gender: 'Female' }
  ];

  const preSelected = [
    { name: 'Jasprit Singh', gender: 'Male' },
    { name: 'Ravindra Jadav', gender: 'Male' },
    { name: 'Hardik Rao', gender: 'Male' },
    { name: 'Shikhar Gupta', gender: 'Male' }
  ];

  const auctionPlayers = [
    // Male players
    { name: 'Ajinkya Reddy', gender: 'Male' },
    { name: 'Bhuvneshwar Iyer', gender: 'Male' },
    { name: 'Cheteshwar Nair', gender: 'Male' },
    { name: 'Dinesh Desai', gender: 'Male' },
    { name: 'Gautam Mehta', gender: 'Male' },
    { name: 'Ishant Joshi', gender: 'Male' },
    { name: 'Kedar Kulkarni', gender: 'Male' },
    { name: 'Lokesh Pandey', gender: 'Male' },
    { name: 'Manish Thakur', gender: 'Male' },
    { name: 'Navdeep Chopra', gender: 'Male' },
    { name: 'Prithvi Malhotra', gender: 'Male' },
    { name: 'Rishabh Agarwal', gender: 'Male' },
    { name: 'Shubman Bansal', gender: 'Male' },
    { name: 'Umesh Saxena', gender: 'Male' },
    { name: 'Varun Sinha', gender: 'Male' },
    { name: 'Yuzvendra Mishra', gender: 'Male' },
    { name: 'Axar Kapoor', gender: 'Male' },
    { name: 'Deepak Bhatia', gender: 'Male' },
    { name: 'Krunal Arora', gender: 'Male' },
    { name: 'Rahul Dravid Jr', gender: 'Male' },
    // Female players
    { name: 'Harmanpreet Kaur', gender: 'Female' },
    { name: 'Jemimah Rodrigues', gender: 'Female' },
    { name: 'Shafali Verma', gender: 'Female' },
    { name: 'Deepti Sharma', gender: 'Female' },
    { name: 'Pooja Vastrakar', gender: 'Female' },
    { name: 'Richa Ghosh', gender: 'Female' },
    { name: 'Radha Yadav', gender: 'Female' },
    { name: 'Renuka Singh', gender: 'Female' },
    { name: 'Sneh Rana', gender: 'Female' },
    { name: 'Taniya Bhatia', gender: 'Female' },
    { name: 'Yastika Bhatia', gender: 'Female' },
    { name: 'Meghna Singh', gender: 'Female' }
  ];

  return { teams, captains, preSelected, auctionPlayers };
};
