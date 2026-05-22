export class TestData {
  static generateFullName(prefix = 'Auto'): string {
    // Form rejects names with numbers — strip non-letters from prefix, append random letters
    const cleanPrefix = prefix.replace(/[^A-Za-z]/g, '') || 'Auto';
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const suffix = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * 26)]).join('');
    return `Test ${cleanPrefix} ${suffix}`;
  }

  static generatePhone(): string {
    const suffixes = ['12345678', '98765432', '11223344', '55667788', '99001122'];
    const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];
    return `09${suffix}`;
  }

  static readonly PROVINCE = 'Hồ Chí Minh';
  static readonly WARD = 'Phường An Hội Đông';
  static readonly STREET = 'Lê Đức Thọ';
  static readonly HOUSE_NUMBER = '12 Test Auto';

  static readonly STAGING_URL =
    '/checkout/register/internet-giga?salechannelcode=tongdaiwifi';

  static readonly PACKAGE_PRICE = '195.000';
  static readonly PACKAGE_NAME = 'Internet giga';

  static readonly FOXPAY_DOMAIN = 'portal-v2-staging.foxpay.vn';

  static readonly TEST_CARD = {
    number: '9704000000000018',
    name: 'NGUYEN VAN A',
    issueDate: '01/20',
    expireDate: '12/30',
    phone: '0912345678',
  };
}
