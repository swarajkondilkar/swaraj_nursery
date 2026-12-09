/* profile.js - customer details and saved address */
function initPage() {
  const user = Auth.require(); if (!user) return;
  const f = $('#profileForm'), a = user.address || {};
  f.elements.name.value = user.name; f.elements.email.value = user.email; f.elements.phone.value = user.phone;
  ['line1','city','state','pincode'].forEach(k => { if (a[k]) f.elements[k].value = a[k]; });
  $('#welcome').textContent = user.name;
  $('#orderCount').textContent = Orders.mine().length;

  f.addEventListener('submit', e => {
    e.preventDefault();
    const v = n => f.elements[n].value.trim(), err = {};
    if (v('name').length < 2) err.name = 'Enter your full name.';
    if (!/^[6-9]\d{9}$/.test(v('phone'))) err.phone = 'Enter a 10-digit mobile number.';
    const anyAddr = ['line1','city','state','pincode'].some(k => v(k));
    if (anyAddr) {
      if (v('line1').length < 5) err.line1 = 'Enter your house number and street.';
      if (v('city').length < 2) err.city = 'Enter your city.';
      if (!v('state')) err.state = 'Choose your state.';
      if (!/^[1-9]\d{5}$/.test(v('pincode'))) err.pincode = 'Enter a valid 6-digit pincode.';
    }
    if (!showErrors(f, err)) return;
    Auth.update(user.email, {
      name: v('name'), phone: v('phone'),
      address: anyAddr ? {name: v('name'), phone: v('phone'), line1: v('line1'), city: v('city'), state: v('state'), pincode: v('pincode')} : null
    });
    $('#welcome').textContent = v('name');
    toast('Profile saved');
  });
  $('#logoutBtn').addEventListener('click', () => Auth.logout());
}
