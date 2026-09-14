class LeakageGenerator:
    @staticmethod
    def leak_msb(k, l, bit_length=256):
        """
        Extracts the l most significant bits of the nonce k.
        Returns the known MSB value and the position shift (256-l).
        """
        shift = bit_length - l
        msb_val = k >> shift
        return msb_val, shift

    @staticmethod
    def leak_lsb(k, l):
        """
        Extracts the l least significant bits of the nonce k.
        Returns the known LSB value and the number of bits leaked.
        """
        mask = (1 << l) - 1
        lsb_val = k & mask
        return lsb_val, l
