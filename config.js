// Supabase project used for sign-in and sync: the same project (and the same login) as
// Circle. Both values are meant to be public: the key only allows what the database's
// row-level security rules permit, and those only let you read and write your own data.
// Leave them empty to run You2 on this device only, with no sync.
window.YOU2_CONFIG = {
  supabaseUrl: 'https://qiabotcewbolzzxxqyjc.supabase.co',
  supabaseKey: 'sb_publishable_oiVsU2JynPFZ-p6hfujcoQ_JP-r4sEr',
  // Public half of the key notifications are signed with (shared with Circle; the private
  // half is a Supabase secret).
  vapidPublicKey: 'BKkc7tZMRKfj9QsY1J35TsuE2mzTqKku-wKFR2y6LCuBw8mv3Ao_tCO-tW6ezaZdjK28d6Rt4poQJgYeqeiwUN0',
};
